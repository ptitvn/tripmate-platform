package vn.tripmate.stay;

import jakarta.persistence.*;
import java.time.LocalDate;
import vn.tripmate.trip.Trip;

@Entity
@Table(name = "trip_stays")
public class Stay {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "trip_id", nullable = false)
    private Trip trip;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(nullable = false, length = 200)
    private String address;

    @Column(nullable = false)
    private LocalDate checkIn;

    @Column(nullable = false)
    private LocalDate checkOut;

    @Column(nullable = false, length = 20)
    private String provider;

    @Column(nullable = false, length = 20)
    private String status;

    @Column(nullable = false)
    private long costVnd;

    protected Stay() {}

    public Stay(Trip trip, StayRequest r) {
        this.trip = trip;
        update(r);
    }

    public void update(StayRequest r) {
        name = r.name().strip();
        address = r.address().strip();
        checkIn = r.checkIn();
        checkOut = r.checkOut();
        provider = r.provider();
        status = r.status();
        costVnd = r.costVnd();
    }

    public StayDto dto() {
        return new StayDto(id, name, address, checkIn, checkOut, provider, status, costVnd);
    }
}
