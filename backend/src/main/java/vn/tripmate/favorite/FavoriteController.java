package vn.tripmate.favorite;
import vn.tripmate.account.AccountService;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;
import java.security.Principal;
import java.util.List;
import java.util.Set;
@RestController @RequestMapping("/api/favorites")
public class FavoriteController {
    private static final Set<String> SEED_SLUGS=Set.of("ho-guom","ha-giang","my-khe","hoi-an","xuan-huong","datanla");
    private final FavoriteRepository favorites;private final AccountService accounts;
    public FavoriteController(FavoriteRepository favorites,AccountService accounts){this.favorites=favorites;this.accounts=accounts;}
    private Long owner(Principal p){return accounts.getByEmail(p.getName()).getId();}
    @GetMapping @Transactional(readOnly=true) public List<String> list(Principal p){return favorites.findAllByOwnerId(owner(p)).stream().map(Favorite::getPlaceSlug).toList();}
    @PutMapping("/{slug}") @ResponseStatus(HttpStatus.NO_CONTENT) @Transactional public void add(Principal p,@PathVariable String slug){
        if(!SEED_SLUGS.contains(slug))throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Địa điểm không tồn tại.");
        Long owner=owner(p);if(favorites.findByOwnerIdAndPlaceSlug(owner,slug).isEmpty())favorites.save(new Favorite(owner,slug));
    }
    @DeleteMapping("/{slug}") @ResponseStatus(HttpStatus.NO_CONTENT) @Transactional public void remove(Principal p,@PathVariable String slug){favorites.findByOwnerIdAndPlaceSlug(owner(p),slug).ifPresent(favorites::delete);}
}
