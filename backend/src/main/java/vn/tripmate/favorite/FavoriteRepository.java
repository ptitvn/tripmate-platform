package vn.tripmate.favorite;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface FavoriteRepository extends JpaRepository<Favorite,Long>{
    List<Favorite> findAllByOwnerId(Long ownerId);
    Optional<Favorite> findByOwnerIdAndPlaceSlug(Long ownerId,String placeSlug);
    boolean existsByPlaceSlug(String placeSlug);
}
