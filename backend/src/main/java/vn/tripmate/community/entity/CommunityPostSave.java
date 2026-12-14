package vn.tripmate.community.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "community_post_saves")
public class CommunityPostSave {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "post_id", nullable = false)
    private Long postId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    protected CommunityPostSave() {}

    public CommunityPostSave(Long postId, Long userId) {
        this.postId = postId;
        this.userId = userId;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getPostId() { return postId; }
    public Long getUserId() { return userId; }
    public Instant getCreatedAt() { return createdAt; }
}
