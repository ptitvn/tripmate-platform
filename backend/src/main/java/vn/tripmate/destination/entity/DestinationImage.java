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

    @Column(name = "thumbnail_url", length = 500)
    private String thumbnailUrl;

    @Column(name = "storage_key", length = 260)
    private String storageKey;

    @Column(name = "storage_provider", nullable = false, length = 32)
    private String storageProvider = "LOCAL_STATIC"; // LOCAL_STATIC | LOCAL_UPLOAD | WIKIMEDIA | OBJECT_STORAGE

    @Column(name = "source_type", nullable = false, length = 32)
    private String sourceType = "SEED"; // SEED | UPLOAD | WIKIMEDIA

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

    @Column(name = "mime_type", length = 60)
    private String mimeType;

    @Column(name = "file_size_bytes")
    private Long fileSizeBytes;

    private Integer width;
    private Integer height;

    @Column(name = "alt_text", length = 240)
    private String altText;

    @Column(length = 500)
    private String description;

    @Column(name = "display_order", nullable = false)
    private int displayOrder = 0;

    @Column(name = "is_cover", nullable = false)
    private boolean isCover = true;

    @Column(name = "verification_status", nullable = false, length = 40)
    private String verificationStatus = "PENDING";

    @Column(name = "is_deleted", nullable = false)
    private boolean isDeleted = false;

    @Column(name = "deleted_at")
    private Instant deletedAt;

    @Column(name = "deleted_by")
    private Long deletedBy;

    @Column(name = "uploaded_by")
    private Long uploadedBy;

    @Column(name = "verified_at")
    private Instant verifiedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @Version
    @Column(nullable = false)
    private long version = 0L;

    protected DestinationImage() {}

    public DestinationImage(
        Long destinationId,
        String imageUrl,
        String sourceUrl,
        String author,
        String license,
        String licenseUrl,
        String attribution,
        String imageHash,
        Integer width,
        Integer height,
        boolean isCover,
        String verificationStatus
    ) {
        this.destinationId = destinationId;
        this.imageUrl = imageUrl;
        this.thumbnailUrl = imageUrl;
        this.sourceUrl = sourceUrl;
        this.author = author;
        this.license = license;
        this.licenseUrl = licenseUrl;
        this.attribution = attribution;
        this.imageHash = imageHash;
        this.width = width;
        this.height = height;
        this.isCover = isCover;
        this.verificationStatus = verificationStatus;
        this.storageProvider = imageUrl != null && imageUrl.startsWith("/images/") ? "LOCAL_STATIC"
            : (imageUrl != null && imageUrl.startsWith("/api/media/") ? "LOCAL_UPLOAD" : "WIKIMEDIA");
        this.sourceType = "LOCAL_STATIC".equals(this.storageProvider) ? "SEED"
            : ("LOCAL_UPLOAD".equals(this.storageProvider) ? "UPLOAD" : "WIKIMEDIA");
        Instant now = Instant.now();
        this.verifiedAt = "VERIFIED".equalsIgnoreCase(verificationStatus) ? now : null;
        this.createdAt = now;
        this.updatedAt = now;
    }

    public void applyUploadMeta(
        String thumbnailUrl,
        String storageKey,
        String storageProvider,
        String sourceType,
        String mimeType,
        Long fileSizeBytes,
        String altText,
        String description,
        int displayOrder,
        Long uploadedBy
    ) {
        this.thumbnailUrl = thumbnailUrl;
        this.storageKey = storageKey;
        if (storageProvider != null && !storageProvider.isBlank()) this.storageProvider = storageProvider;
        if (sourceType != null && !sourceType.isBlank()) this.sourceType = sourceType;
        this.mimeType = mimeType;
        this.fileSizeBytes = fileSizeBytes;
        this.altText = altText;
        this.description = description;
        this.displayOrder = Math.max(0, displayOrder);
        this.uploadedBy = uploadedBy;
        this.updatedAt = Instant.now();
    }

    public void updateMetadata(
        String altText,
        String description,
        String author,
        String license,
        String licenseUrl,
        String attribution,
        String sourceUrl
    ) {
        if (altText != null) this.altText = trimTo(altText, 240);
        if (description != null) this.description = trimTo(description, 500);
        if (author != null) this.author = trimTo(author, 240);
        if (license != null) this.license = trimTo(license, 120);
        if (licenseUrl != null) this.licenseUrl = trimTo(licenseUrl, 500);
        if (attribution != null) this.attribution = trimTo(attribution, 500);
        if (sourceUrl != null) this.sourceUrl = trimTo(sourceUrl, 600);
        this.updatedAt = Instant.now();
    }

    public void setCover(boolean cover) {
        this.isCover = cover;
        this.updatedAt = Instant.now();
    }

    public void setDisplayOrder(int displayOrder) {
        this.displayOrder = Math.max(0, displayOrder);
        this.updatedAt = Instant.now();
    }

    public void markVerification(String status) {
        this.verificationStatus = status;
        Instant now = Instant.now();
        this.verifiedAt = "VERIFIED".equalsIgnoreCase(status) ? now : null;
        this.updatedAt = now;
    }

    public void softDelete(Long adminUserId) {
        this.isDeleted = true;
        this.isCover = false;
        this.deletedAt = Instant.now();
        this.deletedBy = adminUserId;
        this.updatedAt = Instant.now();
    }

    public void restore() {
        this.isDeleted = false;
        this.deletedAt = null;
        this.deletedBy = null;
        this.updatedAt = Instant.now();
    }

    private static String trimTo(String s, int max) {
        String t = s.trim();
        return t.length() > max ? t.substring(0, max) : t;
    }

    public Long getId() { return id; }
    public Long getDestinationId() { return destinationId; }
    public String getImageUrl() { return imageUrl; }
    public String getThumbnailUrl() { return thumbnailUrl != null && !thumbnailUrl.isBlank() ? thumbnailUrl : imageUrl; }
    public String getStorageKey() { return storageKey; }
    public String getStorageProvider() { return storageProvider; }
    public String getSourceType() { return sourceType; }
    public String getSourceUrl() { return sourceUrl; }
    public String getAuthor() { return author; }
    public String getLicense() { return license; }
    public String getLicenseUrl() { return licenseUrl; }
    public String getAttribution() { return attribution; }
    public String getImageHash() { return imageHash; }
    public String getMimeType() { return mimeType; }
    public Long getFileSizeBytes() { return fileSizeBytes; }
    public Integer getWidth() { return width; }
    public Integer getHeight() { return height; }
    public String getAltText() { return altText; }
    public String getDescription() { return description; }
    public int getDisplayOrder() { return displayOrder; }
    public boolean isCover() { return isCover; }
    public String getVerificationStatus() { return verificationStatus; }
    public boolean isDeleted() { return isDeleted; }
    public Instant getDeletedAt() { return deletedAt; }
    public Long getDeletedBy() { return deletedBy; }
    public Long getUploadedBy() { return uploadedBy; }
    public Instant getVerifiedAt() { return verifiedAt; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public long getVersion() { return version; }
}
