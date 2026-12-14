package vn.tripmate.ai.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "ai_feedbacks")
public class AiFeedback {
    @Id
    @Column(length = 36)
    private String id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "generation_id", length = 36)
    private String generationId;

    @Column(name = "itinerary_id", length = 36)
    private String itineraryId;

    @Column(name = "feedback_type", nullable = false, length = 30)
    private String feedbackType; // HELPFUL | NOT_HELPFUL | INACCURATE_PLACE | BUDGET_ISSUE | SCHEDULE_DENSE

    @Column
    private Integer rating; // 1..5 optional

    @Column(length = 120)
    private String reason;

    @Column(length = 500)
    private String comment;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected AiFeedback() {}

    public AiFeedback(
        String id,
        Long userId,
        String generationId,
        String itineraryId,
        String feedbackType,
        Integer rating,
        String reason,
        String comment
    ) {
        this.id = id;
        this.userId = userId;
        this.generationId = generationId;
        this.itineraryId = itineraryId;
        this.feedbackType = feedbackType;
        this.rating = rating;
        this.reason = reason;
        this.comment = comment;
        this.createdAt = Instant.now();
    }

    public String getId() { return id; }
    public Long getUserId() { return userId; }
    public String getGenerationId() { return generationId; }
    public String getItineraryId() { return itineraryId; }
    public String getFeedbackType() { return feedbackType; }
    public Integer getRating() { return rating; }
    public String getReason() { return reason; }
    public String getComment() { return comment; }
    public Instant getCreatedAt() { return createdAt; }
}
