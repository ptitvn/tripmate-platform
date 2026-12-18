package vn.tripmate.ai.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(
    name = "ai_chat_messages",
    uniqueConstraints = @UniqueConstraint(name = "uk_ai_chat_msg_req", columnNames = {"thread_id", "role", "request_id"}),
    indexes = {
        @Index(name = "idx_ai_chat_msg_thread_created", columnList = "thread_id, created_at"),
        @Index(name = "idx_ai_chat_msg_user_created", columnList = "user_id, created_at")
    }
)
public class AiChatMessage {
    @Id
    @Column(length = 36)
    private String id;

    @Column(name = "thread_id", nullable = false, length = 36)
    private String threadId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false, length = 16)
    private String role;

    @Column(name = "response_type", length = 20)
    private String responseType;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "suggestions_json", columnDefinition = "TEXT")
    private String suggestionsJson;

    @Column(name = "proposal_id", length = 36)
    private String proposalId;

    @Column(name = "request_id", length = 80)
    private String requestId;

    @Column(name = "used_llm", nullable = false)
    private boolean usedLlm;

    @Column(name = "credits_charged", nullable = false)
    private int creditsCharged;

    @Column(name = "input_tokens")
    private Integer inputTokens;

    @Column(name = "output_tokens")
    private Integer outputTokens;

    @Column(name = "latency_ms")
    private Long latencyMs;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected AiChatMessage() {}

    public AiChatMessage(
        String id,
        String threadId,
        Long userId,
        String role,
        String responseType,
        String content,
        String suggestionsJson,
        String proposalId,
        String requestId,
        boolean usedLlm,
        int creditsCharged,
        Integer inputTokens,
        Integer outputTokens,
        Long latencyMs
    ) {
        this.id = id;
        this.threadId = threadId;
        this.userId = userId;
        this.role = role;
        this.responseType = responseType;
        this.content = content;
        this.suggestionsJson = suggestionsJson;
        this.proposalId = proposalId;
        this.requestId = requestId;
        this.usedLlm = usedLlm;
        this.creditsCharged = creditsCharged;
        this.inputTokens = inputTokens;
        this.outputTokens = outputTokens;
        this.latencyMs = latencyMs;
        this.createdAt = Instant.now();
    }

    public String getId() { return id; }
    public String getThreadId() { return threadId; }
    public Long getUserId() { return userId; }
    public String getRole() { return role; }
    public String getResponseType() { return responseType; }
    public String getContent() { return content; }
    public String getSuggestionsJson() { return suggestionsJson; }
    public String getProposalId() { return proposalId; }
    public String getRequestId() { return requestId; }
    public boolean isUsedLlm() { return usedLlm; }
    public int getCreditsCharged() { return creditsCharged; }
    public Integer getInputTokens() { return inputTokens; }
    public Integer getOutputTokens() { return outputTokens; }
    public Long getLatencyMs() { return latencyMs; }
    public Instant getCreatedAt() { return createdAt; }
}
