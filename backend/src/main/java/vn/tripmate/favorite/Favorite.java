package vn.tripmate.favorite;
import jakarta.persistence.*;
@Entity @Table(name="favorites",uniqueConstraints=@UniqueConstraint(name="uk_favorite_owner_slug",columnNames={"owner_id","place_slug"}))
public class Favorite {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(name="owner_id",nullable=false) private Long ownerId;
    @Column(name="place_slug",nullable=false,length=80) private String placeSlug;
    protected Favorite(){}
    public Favorite(Long ownerId,String placeSlug){this.ownerId=ownerId;this.placeSlug=placeSlug;}
    public String getPlaceSlug(){return placeSlug;}
}
