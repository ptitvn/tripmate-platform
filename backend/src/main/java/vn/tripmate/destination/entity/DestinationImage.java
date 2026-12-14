package vn.tripmate.destination.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "destination_images")
public class DestinationImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "destination_id", nullable = false)
    private Long destinationId;

    @Column(name = "image_url", nullable = false, length = 500)
    private String imageUrl;

    @Column(name = "source_url", length = 600)
    private String sourceUrl;

    @Column(length = 240)
    private String author;

    @Column(length = 120)
    private String license;

    @Column(name = "license_url", length = 500)
    private String licenseUrl;

    @Column(length = 500)
    private String attribution;

    @Column(name = "image_hash", length = 128)
    private String imageHash;

    private Integer width;
    private Integer height;

    @Column(name = "is_cover", nullable = false)
    private boolean isCover = true;

    @Column(name = "verification_status", nullable = false, length = 40)
    private String verificationStatus = "IMPORTED_CANDIDATE";

    @Column(name = "verified_at")
    private Instant verifiedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected DestinationImage() {}

    public void markVerification(String status) {
        this.verificationStatus = status;
        this.verifiedAt = "VERIFIED".equalsIgnoreCase(status) ? Instant.now() : null;
    }

    public Long getId() { return id; }
    public Long getDestinationId() { return destinationId; }
    public String getImageUrl() { return imageUrl; }
    public String getSourceUrl() { return sourceUrl; }
    public String getAuthor() { return author; }
    public String getLicense() { return license; }
    public String getLicenseUrl() { return licenseUrl; }
    public String getAttribution() { return attribution; }
    public String getImageHash() { return imageHash; }
    public Integer getWidth() { return width; }
    public Integer getHeight() { return height; }
    public boolean isCover() { return isCover; }
    public String getVerificationStatus() { return verificationStatus; }
    public Instant getVerifiedAt() { return verifiedAt; }
    public Instant getCreatedAt() { return createdAt; }
}
