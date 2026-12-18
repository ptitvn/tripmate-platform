package vn.tripmate.ai.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class AiOptionChatDtos {
    private AiOptionChatDtos() {}

    public record ChatMessageRequest(
        @NotBlank(message = "Thiếu phạm vi trò chuyện (scope).")
        @Size(max = 64)
        String scope,

        @NotBlank(message = "Vui lòng nhập nội dung câu hỏi hoặc yêu cầu.")
        @Size(min = 1, max = 1200, message = "Tin nhắn tối đa 1.200 ký tự.")
        String message,

        @Size(max = 36)
        String pendingProposalId,

        Integer expectedOptionsVersion,

        @NotBlank(message = "Thiếu mã chống gửi trùng (requestId).")
        @Size(max = 80)
        String requestId
    ) {}

    public record ApplyProposalRequest(
        Integer expectedOptionsVersion,

        @NotBlank(message = "Thiếu mã chống áp dụng trùng (idempotencyKey).")
        @Size(max = 80)
        String idempotencyKey
    ) {}

    public record UndoChatRequest(
        @NotBlank(message = "Thiếu phạm vi hoàn tác (scope).")
        @Size(max = 64)
        String scope,

        @NotBlank(message = "Thiếu mã hoàn tác (undoToken).")
        @Size(max = 64)
        String undoToken,

        Integer expectedOptionsVersion,

        @Size(max = 80)
        String idempotencyKey
    ) {}

    public record ChatChangeItemDto(
        String label,
        String before,
        String after
    ) {}

    public record ChatProposalDto(
        String proposalId,
        String scope,
        String targetOptionId,
        int baseOptionsVersion,
        String title,
        String summary,
        String reasoning,
        List<ChatChangeItemDto> changes,
        List<String> preserved,
        List<String> warnings,
        List<String> constraints,
        Long beforeTotalVnd,
        long afterTotalVnd,
        Long deltaVnd,
        TravelOptionDto proposedOption,
        String status,
        Instant createdAt
    ) {}

    public record ChatMessageItemDto(
        String messageId,
        String role,
        String responseType,
        String reply,
        List<String> suggestions,
        String proposalId,
        boolean usedLlm,
        int creditsCharged,
        Instant createdAt
    ) {}

    public record ChatThreadStateDto(
        String threadId,
        String scope,
        List<ChatMessageItemDto> messages,
        ChatProposalDto pendingProposal,
        String undoToken,
        List<String> activeConstraints,
        int versionNumber,
        Instant updatedAt
    ) {}

    public record ChatWorkspaceStateDto(
        String generationId,
        int optionsVersion,
        boolean chatEnabled,
        int chatCreditCost,
        int chatDailyUsed,
        int chatDailyLimit,
        int creditsRemaining,
        Map<String, ChatThreadStateDto> threads
    ) {}

    public record ChatTurnResponseDto(
        String threadId,
        String scope,
        String responseType,
        String reply,
        List<String> suggestions,
        ChatProposalDto proposal,
        List<String> activeConstraints,
        boolean usedLlm,
        int creditsCharged,
        int creditsRemaining,
        int chatDailyUsed,
        int chatDailyLimit,
        int optionsVersion,
        boolean idempotentReplay
    ) {}

    public record ApplyProposalResponseDto(
        AiOptionsResponse generation,
        String appliedOptionId,
        String scope,
        String undoToken,
        int optionsVersion,
        boolean idempotentReplay
    ) {}

    public record UndoChatResponseDto(
        AiOptionsResponse generation,
        String scope,
        int optionsVersion
    ) {}
}
