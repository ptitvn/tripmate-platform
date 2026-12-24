package vn.tripmate.ai;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserDto;
import vn.tripmate.ai.config.AiProperties;
import vn.tripmate.ai.dto.GlobalAiAssistantDtos.*;
import vn.tripmate.ai.provider.LlmClient;
import vn.tripmate.ai.provider.LlmCompletionResult;
import vn.tripmate.ai.service.AiUsageService;
import vn.tripmate.ai.service.GlobalAiAssistantService;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.exception.ResourceNotFoundException;

import java.util.UUID;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@TestPropertySource(properties = "spring.datasource.url=jdbc:h2:mem:tripmate_phase10_test;MODE=PostgreSQL;DB_CLOSE_DELAY=-1")
class GlobalAiAssistantTest {

    static final AtomicBoolean FAIL_NEXT_LLM = new AtomicBoolean(false);
    static final AtomicInteger LLM_CALL_COUNT = new AtomicInteger(0);
    static final AtomicReference<String> LAST_USER_PROMPT = new AtomicReference<>("");
    static final AtomicReference<String> NEXT_RESPONSE = new AtomicReference<>(null);

    @TestConfiguration
    static class MockGlobalLlmConfig {
        @Bean
        @Primary
        LlmClient mockLlmClient() {
            return (systemInstruction, userPrompt) -> {
                LLM_CALL_COUNT.incrementAndGet();
                LAST_USER_PROMPT.set(userPrompt);
                if (FAIL_NEXT_LLM.compareAndSet(true, false)) {
                    throw new BusinessException(HttpStatus.SERVICE_UNAVAILABLE, "AI_PROVIDER_503", "Simulated 503");
                }
                String scripted = NEXT_RESPONSE.getAndSet(null);
                if (scripted != null) {
                    return new LlmCompletionResult(scripted, "mock", "gemini-3.5-flash-lite", 180, 120, 110L);
                }
                return new LlmCompletionResult(
                    """
                    {
                      "reply": "Câu trả lời mặc định từ Gemini.",
                      "suggestions": ["Hỏi tiếp"],
                      "activeConstraints": [],
                      "titleSuggestion": "Hỏi chung",
                      "summaryUpdate": "Trao đổi chung",
                      "navActions": [
                        {"label": "Mở AI Planner", "href": "/app/ai-planner"},
                        {"label": "Admin không hợp lệ", "href": "/admin"}
                      ]
                    }
                    """,
                    "mock", "gemini-3.5-flash-lite", 120, 90, 95L
                );
            };
        }
    }

    @Autowired private AccountService accountService;
    @Autowired private GlobalAiAssistantService assistantService;
    @Autowired private AiUsageService usageService;
    @Autowired private AiProperties aiProperties;

    @BeforeEach
    void reset() {
        FAIL_NEXT_LLM.set(false);
        LLM_CALL_COUNT.set(0);
        LAST_USER_PROMPT.set("");
        NEXT_RESPONSE.set(null);
        aiProperties.setChatEnabledRuntime(true);
        aiProperties.setChatCreditCostRuntime(0);
        aiProperties.setChatDailyLimitRuntime(25);
    }

    private UserDto register(String prefix) {
        return accountService.register(new RegisterRequest(
            prefix + " User",
            prefix + "+" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test",
            "TripMateQa!2026"
        ));
    }

    @Test
    void publicGuideAnswersVerifiedHowToWithZeroLlmAndInvitesLoginForFreeform() {
        PublicGuideOverviewDto overview = assistantService.getPublicGuideOverview();
        assertTrue(overview.chatEnabled());
        assertFalse(overview.topics().isEmpty());
        overview.topics().forEach(t ->
            t.actions().forEach(a -> assertFalse(a.href().startsWith("/admin"), "Must never expose admin links"))
        );

        PublicGuideAskResponseDto howTo = assistantService.askPublicGuide(
            new PublicGuideAskRequest("Mời bạn vào nhóm ở đâu?", "/")
        );
        assertTrue(howTo.matchedGuide());
        assertFalse(howTo.requiresAuth());
        assertEquals(0, LLM_CALL_COUNT.get());
        assertTrue(howTo.navActions().stream().anyMatch(a -> "/app/trips".equals(a.href())));

        PublicGuideAskResponseDto freeform = assistantService.askPublicGuide(
            new PublicGuideAskRequest("Dịch câu cảm ơn sang tiếng Nhật", "/explore")
        );
        assertFalse(freeform.matchedGuide());
        assertTrue(freeform.requiresAuth());
        assertEquals(0, LLM_CALL_COUNT.get());
    }

    @Test
    void remembersConstraintsAcrossRouteChangesAndFiltersAdminLinks() {
        UserDto user = register("memroute");

        // Turn 1 on /app/dashboard
        NEXT_RESPONSE.set("""
            {
              "reply": "Cuối tuần đi chỗ yên tĩnh bạn có thể cân nhắc các khu ven hồ hoặc làng quê gần thành phố. Bạn xuất phát từ tỉnh/thành nào để mình gợi ý sát hơn?",
              "suggestions": ["Mình xuất phát từ Hà Nội", "Chỉ đi trong ngày thôi"],
              "activeConstraints": ["Đi chơi cuối tuần", "Thích chỗ yên tĩnh"],
              "titleSuggestion": "Đi chơi cuối tuần yên tĩnh",
              "summaryUpdate": "Tìm chỗ yên tĩnh đi cuối tuần",
              "navActions": [{"label": "Mở Khám phá", "href": "/app/explore"}, {"label": "Cấm admin", "href": "/admin/analytics"}]
            }
            """);
        GlobalChatTurnResponseDto turn1 = assistantService.sendMessage(user.id(), new SendGlobalMessageRequest(
            null, "GENERAL", null, "/app/dashboard",
            "Mình muốn đi chơi cuối tuần, thích chỗ yên tĩnh",
            UUID.randomUUID().toString()
        ));
        assertEquals("GEMINI", turn1.sourceType());
        assertTrue(turn1.usedLlm());
        assertEquals(1, turn1.navActions().size());
        assertEquals("/app/explore", turn1.navActions().getFirst().href());
        assertTrue(turn1.activeConstraints().contains("Thích chỗ yên tĩnh"));

        // Turn 2 after navigating to /app/map — same conversationId
        NEXT_RESPONSE.set("""
            {
              "reply": "Với tiêu chí yên tĩnh và chỉ đi trong ngày, bạn có thể chọn điểm sinh thái cách trung tâm 40-60 km để đi sáng về chiều thoải mái.",
              "suggestions": ["Gợi ý lịch đi sáng về chiều", "Mở bản đồ xem địa điểm"],
              "activeConstraints": ["Đi chơi cuối tuần", "Thích chỗ yên tĩnh", "Chỉ đi trong ngày"],
              "titleSuggestion": "",
              "summaryUpdate": "Tìm chỗ yên tĩnh đi trong ngày cuối tuần",
              "navActions": []
            }
            """);
        GlobalChatTurnResponseDto turn2 = assistantService.sendMessage(user.id(), new SendGlobalMessageRequest(
            turn1.conversationId(), "GENERAL", null, "/app/map",
            "Chỉ đi trong ngày thôi",
            UUID.randomUUID().toString()
        ));
        assertEquals(turn1.conversationId(), turn2.conversationId());
        assertTrue(LAST_USER_PROMPT.get().contains("Thích chỗ yên tĩnh"));
        assertEquals(3, turn2.activeConstraints().size());

        // Turn 3: Website how-to question -> 0 LLM call fast-path!
        int callsBeforeGuide = LLM_CALL_COUNT.get();
        GlobalChatTurnResponseDto guideTurn = assistantService.sendMessage(user.id(), new SendGlobalMessageRequest(
            turn1.conversationId(), "GENERAL", null, "/app/map",
            "Mời bạn vào nhóm ở đâu?",
            UUID.randomUUID().toString()
        ));
        assertEquals("GUIDE", guideTurn.sourceType());
        assertFalse(guideTurn.usedLlm());
        assertEquals(callsBeforeGuide, LLM_CALL_COUNT.get());
        assertTrue(guideTurn.navActions().stream().anyMatch(a -> "/app/trips".equals(a.href())));
    }

    @Test
    void enforcesOwnershipIdempotencyDeleteErrorRefundAndToggle() {
        UserDto owner = register("gowner");
        UserDto other = register("gother");

        ConversationDetailDto created = assistantService.createConversation(
            owner.id(), new CreateConversationRequest("GENERAL", null, "Dịch & kiến thức", "/explore")
        );

        // Cross-account access rejected
        assertThrows(ResourceNotFoundException.class, () -> assistantService.getConversation(other.id(), created.conversationId()));
        assertThrows(ResourceNotFoundException.class, () -> assistantService.renameConversation(other.id(), created.conversationId(), new RenameConversationRequest("Hack title")));
        assertThrows(ResourceNotFoundException.class, () -> assistantService.deleteConversation(other.id(), created.conversationId()));

        // Owner rename persists and workspace returns previewText
        ConversationSummaryDto renamed = assistantService.renameConversation(owner.id(), created.conversationId(), new RenameConversationRequest("Tiếng Nhật giao tiếp"));
        assertEquals("Tiếng Nhật giao tiếp", renamed.title());

        // Idempotent send with same requestId -> 1 LLM call only
        String reqId = UUID.randomUUID().toString();
        NEXT_RESPONSE.set("""
            {
              "reply": "Cảm ơn trong tiếng Nhật lịch sự là ありがとうございます (Arigatou gozaimasu).",
              "suggestions": ["Dịch câu xin lỗi sang tiếng Nhật"],
              "activeConstraints": [],
              "titleSuggestion": "Dịch tiếng Nhật",
              "summaryUpdate": "Dịch câu cảm ơn sang tiếng Nhật",
              "navActions": []
            }
            """);
        int before = LLM_CALL_COUNT.get();
        GlobalChatTurnResponseDto first = assistantService.sendMessage(owner.id(), new SendGlobalMessageRequest(
            created.conversationId(), "GENERAL", null, "/explore",
            "Dịch câu cảm ơn sang tiếng Nhật", reqId
        ));
        GlobalChatTurnResponseDto replay = assistantService.sendMessage(owner.id(), new SendGlobalMessageRequest(
            created.conversationId(), "GENERAL", null, "/explore",
            "Dịch câu cảm ơn sang tiếng Nhật", reqId
        ));
        assertFalse(first.idempotentReplay());
        assertTrue(replay.idempotentReplay());
        assertEquals(before + 1, LLM_CALL_COUNT.get());

        // Refund credit on 503 error when chatCreditCost > 0
        aiProperties.setChatCreditCostRuntime(1);
        int creditsBefore = usageService.getQuotaStatus(owner.id()).creditsRemaining();
        FAIL_NEXT_LLM.set(true);
        assertThrows(BusinessException.class, () -> assistantService.sendMessage(owner.id(), new SendGlobalMessageRequest(
            created.conversationId(), "GENERAL", null, "/explore",
            "Tại sao bầu trời có màu xanh?", UUID.randomUUID().toString()
        )));
        assertEquals(creditsBefore, usageService.getQuotaStatus(owner.id()).creditsRemaining());

        // Delete conversation removes it from owner's workspace
        assistantService.deleteConversation(owner.id(), created.conversationId());
        assertThrows(ResourceNotFoundException.class, () -> assistantService.getConversation(owner.id(), created.conversationId()));

        // Feature toggle AI_CHAT_ENABLED=false disables cleanly
        aiProperties.setChatEnabledRuntime(false);
        BusinessException disabled = assertThrows(BusinessException.class, () -> assistantService.sendMessage(owner.id(), new SendGlobalMessageRequest(
            null, "GENERAL", null, "/", "Xin chào", UUID.randomUUID().toString()
        )));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, disabled.getStatus());
        assertEquals("AI_CHAT_DISABLED", disabled.getCode());
    }
}
