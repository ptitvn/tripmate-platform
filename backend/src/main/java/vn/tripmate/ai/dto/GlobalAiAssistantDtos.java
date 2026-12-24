package vn.tripmate.ai.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import vn.tripmate.ai.action.AiActionDtos.ActionProposalDto;

import java.time.Instant;
import java.util.List;

public final class GlobalAiAssistantDtos {
    private GlobalAiAssistantDtos() {}

    public record DataMetricDto(
        String label,
        String value,
        String emphasis // null | "positive" | "warning" | "danger"
    ) {}

    public record DataCardDto(
        String title,
        String subtitle,
        List<DataMetricDto> metrics,
        List<String> items,
        String tone // "neutral" | "info" | "warning" | "danger"
    ) {}

    public record TripChoiceDto(
        Long tripId,
        String title,
        String destination,
        String myRole
    ) {}

    public record NavActionDto(
        String label,
        String href
    ) {}

    public record CreateConversationRequest(
        @Size(max = 24)
        String scopeType,

        @Size(max = 64)
        String scopeId,

        @Size(max = 180)
        String title,

        @Size(max = 160)
        String pagePath
    ) {}

    public record RenameConversationRequest(
        @NotBlank(message = "Vui lòng nhập tiêu đề cuộc trò chuyện.")
        @Size(min = 1, max = 180, message = "Tiêu đề tối đa 180 ký tự.")
        String title
    ) {}

    public record SendGlobalMessageRequest(
        @Size(max = 36)
        String conversationId,

        @Size(max = 24)
        String scopeType,

        @Size(max = 64)
        String scopeId,

        @Size(max = 160)
        String pagePath,

        Integer activeDayNumber,

        @NotBlank(message = "Vui lòng nhập nội dung câu hỏi.")
        @Size(min = 1, max = 1200, message = "Tin nhắn tối đa 1.200 ký tự.")
        String message,

        @NotBlank(message = "Thiếu mã chống gửi trùng (requestId).")
        @Size(max = 80)
        String requestId
    ) {
        public SendGlobalMessageRequest(
            String conversationId,
            String scopeType,
            String scopeId,
            String pagePath,
            String message,
            String requestId
        ) {
            this(conversationId, scopeType, scopeId, pagePath, null, message, requestId);
        }
    }

    public record PublicGuideAskRequest(
        @NotBlank(message = "Vui lòng nhập câu hỏi.")
        @Size(min = 1, max = 500)
        String message,

        @Size(max = 160)
        String pagePath
    ) {}

    public record GuideTopicDto(
        String id,
        String question,
        String category,
        String answer,
        List<NavActionDto> actions
    ) {}

    public record PublicGuideOverviewDto(
        boolean chatEnabled,
        int chatCreditCost,
        int chatDailyLimit,
        List<GuideTopicDto> topics
    ) {}

    public record PublicGuideAskResponseDto(
        boolean matchedGuide,
        boolean requiresAuth,
        String reply,
        List<NavActionDto> navActions,
        List<String> suggestions
    ) {}

    public record AssistantMessageDto(
        String messageId,
        String role,
        String sourceType,
        String reply,
        List<String> suggestions,
        List<NavActionDto> navActions,
        boolean usedLlm,
        int creditsCharged,
        Instant createdAt,
        List<DataCardDto> dataCards,
        List<TripChoiceDto> tripChoices,
        ActionProposalDto actionProposal
    ) {
        public AssistantMessageDto(
            String messageId,
            String role,
            String sourceType,
            String reply,
            List<String> suggestions,
            List<NavActionDto> navActions,
            boolean usedLlm,
            int creditsCharged,
            Instant createdAt
        ) {
            this(messageId, role, sourceType, reply, suggestions, navActions, usedLlm, creditsCharged, createdAt, List.of(), List.of(), null);
        }
    }

    public record ConversationSummaryDto(
        String conversationId,
        String scopeType,
        String scopeId,
        String title,
        String lastPagePath,
        Instant updatedAt,
        String previewText
    ) {
        public ConversationSummaryDto(
            String conversationId,
            String scopeType,
            String scopeId,
            String title,
            String lastPagePath,
            Instant updatedAt
        ) {
            this(conversationId, scopeType, scopeId, title, lastPagePath, updatedAt, null);
        }
    }

    public record ConversationDetailDto(
        String conversationId,
        String scopeType,
        String scopeId,
        String title,
        List<String> activeConstraints,
        List<AssistantMessageDto> messages,
        Instant updatedAt
    ) {}

    public record AssistantWorkspaceDto(
        boolean chatEnabled,
        int chatCreditCost,
        int chatDailyUsed,
        int chatDailyLimit,
        int creditsRemaining,
        List<ConversationSummaryDto> conversations
    ) {}

    public record GlobalChatTurnResponseDto(
        String conversationId,
        String conversationTitle,
        String scopeType,
        String scopeId,
        String sourceType,
        String reply,
        List<String> suggestions,
        List<NavActionDto> navActions,
        List<String> activeConstraints,
        boolean usedLlm,
        int creditsCharged,
        int creditsRemaining,
        int chatDailyUsed,
        int chatDailyLimit,
        boolean idempotentReplay,
        List<DataCardDto> dataCards,
        List<TripChoiceDto> tripChoices,
        ActionProposalDto actionProposal
    ) {
        public GlobalChatTurnResponseDto(
            String conversationId,
            String conversationTitle,
            String scopeType,
            String scopeId,
            String sourceType,
            String reply,
            List<String> suggestions,
            List<NavActionDto> navActions,
            List<String> activeConstraints,
            boolean usedLlm,
            int creditsCharged,
            int creditsRemaining,
            int chatDailyUsed,
            int chatDailyLimit,
            boolean idempotentReplay,
            List<DataCardDto> dataCards,
            List<TripChoiceDto> tripChoices
        ) {
            this(
                conversationId, conversationTitle, scopeType, scopeId, sourceType, reply,
                suggestions, navActions, activeConstraints, usedLlm, creditsCharged, creditsRemaining,
                chatDailyUsed, chatDailyLimit, idempotentReplay, dataCards, tripChoices, null
            );
        }

        public GlobalChatTurnResponseDto(
            String conversationId,
            String conversationTitle,
            String scopeType,
            String scopeId,
            String sourceType,
            String reply,
            List<String> suggestions,
            List<NavActionDto> navActions,
            List<String> activeConstraints,
            boolean usedLlm,
            int creditsCharged,
            int creditsRemaining,
            int chatDailyUsed,
            int chatDailyLimit,
            boolean idempotentReplay
        ) {
            this(
                conversationId, conversationTitle, scopeType, scopeId, sourceType, reply,
                suggestions, navActions, activeConstraints, usedLlm, creditsCharged, creditsRemaining,
                chatDailyUsed, chatDailyLimit, idempotentReplay, List.of(), List.of(), null
            );
        }
    }
}
