package vn.tripmate.favorite;

import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import vn.tripmate.account.AccountService;
import vn.tripmate.common.ApiResponse;
import vn.tripmate.destination.dto.Phase06aDtos.DestinationDto;
import vn.tripmate.destination.entity.Destination;
import vn.tripmate.destination.service.DestinationService;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/favorites")
public class FavoriteController {
    private final FavoriteRepository favorites;
    private final DestinationService destinations;
    private final AccountService accounts;

    public FavoriteController(
        FavoriteRepository favorites,
        DestinationService destinations,
        AccountService accounts
    ) {
        this.favorites = favorites;
        this.destinations = destinations;
        this.accounts = accounts;
    }

    private Long owner(Principal p) {
        return accounts.getByEmail(p.getName()).getId();
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<String> list(Principal p) {
        return favorites.findAllByOwnerId(owner(p)).stream().map(Favorite::getPlaceSlug).toList();
    }

    @GetMapping("/details")
    @Transactional(readOnly = true)
    public ApiResponse<List<DestinationDto>> listDetails(Principal p) {
        List<DestinationDto> out = favorites.findAllByOwnerId(owner(p)).stream()
            .map(fav -> {
                try {
                    return destinations.toDto(destinations.findByIdOrSlug(fav.getPlaceSlug()));
                } catch (Exception e) {
                    return null;
                }
            })
            .filter(d -> d != null)
            .toList();
        return ApiResponse.ok("Danh sách địa điểm yêu thích.", out);
    }

    @PostMapping("/{idOrSlug}")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public ApiResponse<DestinationDto> addPost(Principal p, @PathVariable String idOrSlug) {
        Destination dest = destinations.findByIdOrSlug(idOrSlug);
        Long ownerId = owner(p);
        if (favorites.findByOwnerIdAndPlaceSlug(ownerId, dest.getSlug()).isEmpty()) {
            favorites.save(new Favorite(ownerId, dest.getSlug()));
        }
        return ApiResponse.ok("Đã lưu địa điểm vào danh sách yêu thích.", destinations.toDto(dest));
    }

    @PutMapping("/{idOrSlug}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void add(Principal p, @PathVariable String idOrSlug) {
        Destination dest = destinations.findByIdOrSlug(idOrSlug);
        Long ownerId = owner(p);
        if (favorites.findByOwnerIdAndPlaceSlug(ownerId, dest.getSlug()).isEmpty()) {
            favorites.save(new Favorite(ownerId, dest.getSlug()));
        }
    }

    @DeleteMapping("/{idOrSlug}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void remove(Principal p, @PathVariable String idOrSlug) {
        String slug = idOrSlug;
        try {
            slug = destinations.findByIdOrSlug(idOrSlug).getSlug();
        } catch (Exception ignored) {
        }
        favorites.findByOwnerIdAndPlaceSlug(owner(p), slug).ifPresent(favorites::delete);
    }
}
