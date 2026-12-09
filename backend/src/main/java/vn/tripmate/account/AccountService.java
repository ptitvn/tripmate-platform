package vn.tripmate.account;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.util.Locale;
import java.nio.charset.StandardCharsets;
@Service
public class AccountService {
    private final UserRepository users;
    private final PasswordEncoder passwords;
    public AccountService(UserRepository users,PasswordEncoder passwords){this.users=users;this.passwords=passwords;}
    @Transactional
    public UserDto register(RegisterRequest request){
        String email=request.email().strip().toLowerCase(Locale.ROOT);
        String name=request.name().strip();
        if(name.length()<2) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Tên phải có ít nhất 2 ký tự.");
        if(request.password().getBytes(StandardCharsets.UTF_8).length>72) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Mật khẩu vượt quá 72 byte UTF-8.");
        if(users.existsByEmail(email)) throw new ResponseStatusException(HttpStatus.CONFLICT,"Email đã được đăng ký.");
        return UserDto.from(users.saveAndFlush(new UserAccount(name,email,passwords.encode(request.password()))));
    }
    @Transactional(readOnly=true)
    public UserAccount getByEmail(String email){return users.findByEmail(email).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Phiên đăng nhập không hợp lệ."));}
}
