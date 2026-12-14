package vn.tripmate.admin.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "destination_categories")
public class DestinationCategory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 80)
    private String name;

    @Column(name = "display_order", nullable = false)
    private int displayOrder;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    protected DestinationCategory() {}

    public DestinationCategory(String name, int displayOrder, boolean active) {
        this.name = name.trim();
        this.displayOrder = displayOrder;
        this.active = active;
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    public void update(String name, Integer displayOrder, Boolean active) {
        if (name != null && !name.isBlank()) this.name = name.trim();
        if (displayOrder != null) this.displayOrder = displayOrder;
        if (active != null) this.active = active;
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public int getDisplayOrder() { return displayOrder; }
    public boolean isActive() { return active; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
