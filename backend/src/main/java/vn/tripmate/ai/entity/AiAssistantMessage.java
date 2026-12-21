package vn.tripmate.ai.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(
    name = "ai_assistant_messages",
    uniqueConstraints = @UniqueConstraint(name = "uk_ai_asst_msg_req", columnNames = {"conversation_id", "role", "request_id"}),
    indexes = {
        @Index(name = "idx_ai_asst_msg_conv_created", columnList = "conversation_id, created_at"),
        @Index(name = "idx_ai_asst_msg_user_llm", columnList = "user_id, used_llm, created_at")
    }
)
public class AiAssistantMessage {
    @Id
    @Column(length = 36)
    private String id;

    @Column(name = "conversation_id", nullable = false, length = 36)
    private String conversationId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false, length = 16)
    private String role;

    @Column(name = "source_type", length = 24)
    private String sourceType;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "suggestions_json", columnDefinition = "TEXT")
    private String suggestionsJson;

    @Column(name = "nav_actions_json", columnDefinition = "TEXT")
    private String navActionsJson;

    @Column(name = "data_cards_json", columnDefinition = "TEXT")
    private String dataCardsJson;

    @Column(name = "trip_choices_json", columnDefinition = "TEXT")
    private String tripChoicesJson;

    @Column(name = "action_proposal_id", length = 36)
    private String actionProposalId;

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

    protected AiAssistantMessage() {}

    public AiAssistantMessage(
        String id,
        String conversationId,
        Long userId,
        String role,
        String sourceType,
        String content,
        String suggestionsJson,
        String navActionsJson,
        String requestId,
        boolean usedLlm,
        int creditsCharged,
        Integer inputTokens,
        Integer outputTokens,
        Long latencyMs
    ) {
        this.id = id;
        this.conversationId = conversationId;
        this.userId = userId;
        this.role = role;
        this.sourceType = sourceType;
        this.content = content;
        this.suggestionsJson = suggestionsJson;
        this.navActionsJson = navActionsJson;
        this.requestId = requestId;
        this.usedLlm = usedLlm;
        this.creditsCharged = creditsCharged;
        this.inputTokens = inputTokens;
        this.outputTokens = outputTokens;
        this.latencyMs = latencyMs;
        this.createdAt = Instant.now();
    }

    public void attachRichMetadata(String dataCardsJson, String tripChoicesJson, String actionProposalId) {
        this.dataCardsJson = dataCardsJson;
        this.tripChoicesJson = tripChoicesJson;
        this.actionProposalId = actionProposalId;
    }

    public String getId() { return id; }
    public String getConversationId() { return conversationId; }
    public Long getUserId() { return userId; }
    public String getRole() { return role; }
    public String getSourceType() { return sourceType; }
    public String getContent() { return content; }
    public String getSuggestionsJson() { return suggestionsJson; }
    public String getNavActionsJson() { return navActionsJson; }
    public String getDataCardsJson() { return dataCardsJson; }
    public String getTripChoicesJson() { return tripChoicesJson; }
    public String getActionProposalId() { return actionProposalId; }
    public String getRequestId() { return requestId; }
    public boolean isUsedLlm() { return usedLlm; }
    public int getCreditsCharged() { return creditsCharged; }
    public Integer getInputTokens() { return inputTokens; }
    public Integer getOutputTokens() { return outputTokens; }
    public Long getLatencyMs() { return latencyMs; }
    public Instant getCreatedAt() { return createdAt; }
}
