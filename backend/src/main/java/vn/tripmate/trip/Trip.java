package vn.tripmate.trip;
import jakarta.persistence.*;
import java.time.LocalDate;
@Entity
@Table(name="trips",indexes=@Index(name="idx_trip_owner",columnList="owner_id"))
public class Trip {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(name="owner_id",nullable=false) private Long ownerId;
    @Column(nullable=false,length=120) private String title;
    @Column(nullable=false,length=120) private String destination;
    @Column(nullable=false) private LocalDate startDate;
    @Column(nullable=false) private LocalDate endDate;
    @Column(nullable=false) private long budgetVnd;
    protected Trip(){}
    public Trip(Long ownerId,TripRequest input){this.ownerId=ownerId;update(input);}
    public void update(TripRequest input){title=input.title().strip();destination=input.destination().strip();startDate=input.startDate();endDate=input.endDate();budgetVnd=input.budgetVnd();}
    public Long getId(){return id;} public Long getOwnerId(){return ownerId;} public String getTitle(){return title;} public String getDestination(){return destination;} public LocalDate getStartDate(){return startDate;} public LocalDate getEndDate(){return endDate;} public long getBudgetVnd(){return budgetVnd;}
}
