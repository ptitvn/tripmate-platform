package vn.tripmate.community.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "community_post_reports")
public class CommunityPostReport {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "post_id", nullable = false)
    private Long postId;

    @Column(name = "reporter_user_id", nullable = false)
    private Long reporterUserId;

    @Column(nullable = false, length = 400)
    private String reason;

    @Column(nullable = false, length = 20)
    private String status = "PENDING";

    @Column(name = "reviewed_by_user_id")
    private Long reviewedByUserId;

    @Column(name = "reviewed_at")
    private Instant reviewedAt;

    @Column(length = 400)
    private String resolution;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    protected CommunityPostReport() {}

    public CommunityPostReport(Long postId, Long reporterUserId, String reason) {
        this.postId = postId;
        this.reporterUserId = reporterUserId;
        this.reason = reason;
        this.status = "PENDING";
        this.createdAt = Instant.now();
    }

    public void resolve(String newStatus, Long adminUserId, String resolution) {
        this.status = newStatus;
        this.reviewedByUserId = adminUserId;
        this.reviewedAt = Instant.now();
        this.resolution = resolution;
    }

    public Long getId() { return id; }
    public Long getPostId() { return postId; }
    public Long getReporterUserId() { return reporterUserId; }
    public String getReason() { return reason; }
    public String getStatus() { return status; }
    public Long getReviewedByUserId() { return reviewedByUserId; }
    public Instant getReviewedAt() { return reviewedAt; }
    public String getResolution() { return resolution; }
    public Instant getCreatedAt() { return createdAt; }
}
