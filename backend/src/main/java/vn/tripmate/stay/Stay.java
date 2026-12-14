package vn.tripmate.stay;

import jakarta.persistence.*;
import java.time.Instant;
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

    @Column(name = "accommodation_type", nullable = false, length = 40)
    private String accommodationType = "HOTEL";

    @Column(name = "room_count", nullable = false)
    private int roomCount = 1;

    @Column(name = "guest_count", nullable = false)
    private int guestCount = 2;

    @Column(name = "actual_cost_vnd")
    private Long actualCostVnd;

    @Column(nullable = false, length = 10)
    private String currency = "VND";

    @Column(name = "external_url", length = 500)
    private String externalUrl;

    @Column(name = "booking_reference", length = 120)
    private String bookingReference;

    @Column(length = 500)
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Stay() {}

    public Stay(Trip trip, StayRequest r) {
        this.trip = trip;
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
        update(r);
    }

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        if (this.createdAt == null) this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public void update(StayRequest r) {
        name = r.name().strip();
        address = r.address().strip();
        checkIn = r.checkIn();
        checkOut = r.checkOut();
        provider = r.provider();
        status = r.status();
        costVnd = r.costVnd();
        updatedAt = Instant.now();
    }

    public void updateExtended(
        String accommodationType,
        Integer roomCount,
        Integer guestCount,
        Long actualCostVnd,
        String externalUrl,
        String bookingReference,
        String notes
    ) {
        if (accommodationType != null && !accommodationType.isBlank()) this.accommodationType = accommodationType.strip().toUpperCase();
        if (roomCount != null && roomCount >= 1) this.roomCount = roomCount;
        if (guestCount != null && guestCount >= 1) this.guestCount = guestCount;
        this.actualCostVnd = actualCostVnd;
        this.externalUrl = externalUrl;
        this.bookingReference = bookingReference;
        this.notes = notes;
        this.updatedAt = Instant.now();
    }

    public StayDto dto() {
        return new StayDto(id, name, address, checkIn, checkOut, provider, status, costVnd);
    }

    public Long getId() { return id; }
    public Trip getTrip() { return trip; }
    public String getName() { return name; }
    public String getAddress() { return address; }
    public LocalDate getCheckIn() { return checkIn; }
    public LocalDate getCheckOut() { return checkOut; }
    public String getProvider() { return provider; }
    public String getStatus() { return status; }
    public long getCostVnd() { return costVnd; }
    public String getAccommodationType() { return accommodationType; }
    public int getRoomCount() { return roomCount; }
    public int getGuestCount() { return guestCount; }
    public Long getActualCostVnd() { return actualCostVnd; }
    public String getCurrency() { return currency; }
    public String getExternalUrl() { return externalUrl; }
    public String getBookingReference() { return bookingReference; }
    public String getNotes() { return notes; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
