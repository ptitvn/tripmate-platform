package vn.tripmate.account;
import jakarta.validation.Valid;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import java.security.Principal;
import java.util.Map;
@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AccountService accounts;
    public AuthController(AccountService accounts){this.accounts=accounts;}
    @GetMapping("/csrf") public Map<String,String> csrf(CsrfToken token){return Map.of("headerName",token.getHeaderName(),"token",token.getToken());}
    @PostMapping("/register") @ResponseStatus(HttpStatus.CREATED) public UserDto register(@Valid @RequestBody RegisterRequest input){return accounts.register(input);}
    @GetMapping("/me") public UserDto me(Principal principal){return UserDto.from(accounts.getByEmail(principal.getName()));}
}
