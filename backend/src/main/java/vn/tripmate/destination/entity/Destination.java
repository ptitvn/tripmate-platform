package vn.tripmate.destination.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "destinations")
public class Destination {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String slug;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(name = "short_description", nullable = false, length = 320)
    private String shortDescription;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, length = 40)
    private String region;

    @Column(nullable = false, length = 80)
    private String province;

    @Column(nullable = false, length = 60)
    private String category;

    @Column(name = "tags_csv", length = 300)
    private String tagsCsv;

    @Column(length = 240)
    private String address;

    private Double latitude;
    private Double longitude;

    @Column(name = "estimated_min_cost_vnd")
    private Long estimatedMinCostVnd;

    @Column(name = "estimated_max_cost_vnd")
    private Long estimatedMaxCostVnd;

    @Column(nullable = false, length = 10)
    private String currency = "VND";

    @Column(name = "suggested_duration_minutes", nullable = false)
    private int suggestedDurationMinutes = 120;

    @Column(name = "cover_image_url", length = 500)
    private String coverImageUrl;

    @Column(name = "website_url", length = 300)
    private String websiteUrl;

    @Column(name = "source_url", length = 300)
    private String sourceUrl;

    @Column(name = "verification_status", nullable = false, length = 40)
    private String verificationStatus = "DATABASE_UNVERIFIED";

    @Column(name = "last_verified_at")
    private Instant lastVerifiedAt;

    @Column(nullable = false, length = 20)
    private String status = "ACTIVE";

    @Column(name = "search_normalized", nullable = false, length = 400)
    private String searchNormalized;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Destination() {}

    public Destination(
        String slug, String name, String shortDescription, String description,
        String region, String province, String category, String tagsCsv,
        String address, Double latitude, Double longitude,
        Long estimatedMinCostVnd, Long estimatedMaxCostVnd, int suggestedDurationMinutes,
        String coverImageUrl, String websiteUrl, String sourceUrl,
        String status, String searchNormalized
    ) {
        this.slug = slug;
        this.name = name;
        this.shortDescription = shortDescription;
        this.description = description;
        this.region = region;
        this.province = province;
        this.category = category;
        this.tagsCsv = tagsCsv;
        this.address = address;
        this.latitude = latitude;
        this.longitude = longitude;
        this.estimatedMinCostVnd = estimatedMinCostVnd;
        this.estimatedMaxCostVnd = estimatedMaxCostVnd;
        this.currency = "VND";
        this.suggestedDurationMinutes = Math.max(15, suggestedDurationMinutes);
        this.coverImageUrl = coverImageUrl;
        this.websiteUrl = websiteUrl;
        this.sourceUrl = sourceUrl;
        this.verificationStatus = "UNVERIFIED";
        this.status = (status == null || status.isBlank()) ? "ACTIVE" : status;
        this.searchNormalized = searchNormalized;
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    public void updateAdminFields(
        String name, String shortDescription, String description,
        String region, String province, String category, String tagsCsv,
        String address, Double latitude, Double longitude,
        Long estimatedMinCostVnd, Long estimatedMaxCostVnd, Integer suggestedDurationMinutes,
        String coverImageUrl, String websiteUrl, String sourceUrl, String searchNormalized
    ) {
        if (name != null && !name.isBlank()) this.name = name.trim();
        if (shortDescription != null) this.shortDescription = shortDescription.trim();
        if (description != null) this.description = description.trim();
        if (region != null && !region.isBlank()) this.region = region.trim();
        if (province != null && !province.isBlank()) this.province = province.trim();
        if (category != null && !category.isBlank()) this.category = category.trim();
        if (tagsCsv != null) this.tagsCsv = tagsCsv.trim();
        this.address = address;
        this.latitude = latitude;
        this.longitude = longitude;
        this.estimatedMinCostVnd = estimatedMinCostVnd;
        this.estimatedMaxCostVnd = estimatedMaxCostVnd;
        if (suggestedDurationMinutes != null && suggestedDurationMinutes >= 15) {
            this.suggestedDurationMinutes = suggestedDurationMinutes;
        }
        this.coverImageUrl = coverImageUrl;
        this.websiteUrl = websiteUrl;
        this.sourceUrl = sourceUrl;
        if (searchNormalized != null) this.searchNormalized = searchNormalized;
        this.updatedAt = Instant.now();
    }

    public void updateStatus(String status) {
        this.status = status;
        this.updatedAt = Instant.now();
    }

    public void updateCoverImage(String coverImageUrl, String sourceUrl) {
        if (coverImageUrl != null && !coverImageUrl.isBlank()) {
            this.coverImageUrl = coverImageUrl.trim();
        }
        if (sourceUrl != null && !sourceUrl.isBlank()) {
            this.sourceUrl = sourceUrl.trim();
        }
        this.updatedAt = Instant.now();
    }

    public void updateVerification(String verificationStatus, String sourceUrl) {
        this.verificationStatus = verificationStatus;
        if (sourceUrl != null && !sourceUrl.isBlank()) {
            this.sourceUrl = sourceUrl.trim();
        }
        this.lastVerifiedAt = "VERIFIED".equals(verificationStatus) ? Instant.now() : this.lastVerifiedAt;
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getSlug() { return slug; }
    public String getName() { return name; }
    public String getShortDescription() { return shortDescription; }
    public String getDescription() { return description; }
    public String getRegion() { return region; }
    public String getProvince() { return province; }
    public String getCategory() { return category; }
    public String getTagsCsv() { return tagsCsv; }
    public String getAddress() { return address; }
    public Double getLatitude() { return latitude; }
    public Double getLongitude() { return longitude; }
    public Long getEstimatedMinCostVnd() { return estimatedMinCostVnd; }
    public Long getEstimatedMaxCostVnd() { return estimatedMaxCostVnd; }
    public String getCurrency() { return currency; }
    public int getSuggestedDurationMinutes() { return suggestedDurationMinutes; }
    public String getCoverImageUrl() { return coverImageUrl; }
    public String getWebsiteUrl() { return websiteUrl; }
    public String getSourceUrl() { return sourceUrl; }
    public String getVerificationStatus() { return verificationStatus; }
    public Instant getLastVerifiedAt() { return lastVerifiedAt; }
    public String getStatus() { return status; }
    public String getSearchNormalized() { return searchNormalized; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
