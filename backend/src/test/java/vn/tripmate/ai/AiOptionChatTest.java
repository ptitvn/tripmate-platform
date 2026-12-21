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
import vn.tripmate.ai.dto.*;
import vn.tripmate.ai.dto.AiOptionChatDtos.*;
import vn.tripmate.ai.provider.LlmClient;
import vn.tripmate.ai.provider.LlmCompletionResult;
import vn.tripmate.ai.service.AiDetailedItineraryService;
import vn.tripmate.ai.service.AiOptionChatService;
import vn.tripmate.ai.service.AiOptionPlannerService;
import vn.tripmate.ai.service.AiUsageService;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.exception.ResourceNotFoundException;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@TestPropertySource(properties = "spring.datasource.url=jdbc:h2:mem:tripmate_chat_test;MODE=PostgreSQL;DB_CLOSE_DELAY=-1")
class AiOptionChatTest {

    static final AtomicBoolean FAIL_NEXT_LLM = new AtomicBoolean(false);
    static final AtomicBoolean RETURN_MALFORMED_JSON = new AtomicBoolean(false);
    static final AtomicInteger LLM_CALL_COUNT = new AtomicInteger(0);
    static final AtomicReference<String> LAST_USER_PROMPT = new AtomicReference<>("");
    static final AtomicReference<String> NEXT_CHAT_RESPONSE = new AtomicReference<>(null);

    @TestConfiguration
    static class MockChatLlmConfig {
        @Bean
        @Primary
        LlmClient mockLlmClient() {
            return (systemInstruction, userPrompt) -> {
                LLM_CALL_COUNT.incrementAndGet();
                LAST_USER_PROMPT.set(userPrompt);
                if (FAIL_NEXT_LLM.compareAndSet(true, false)) {
                    throw new BusinessException(HttpStatus.SERVICE_UNAVAILABLE, "AI_PROVIDER_503", "Simulated 503");
                }
                if (RETURN_MALFORMED_JSON.get()) {
                    return new LlmCompletionResult("NOT_VALID_JSON{{{", "mock", "gemini-3.5-flash-lite", 50, 10, 40L);
                }
                if (systemInstruction.contains("responseType") || userPrompt.contains("<chat_scope>")) {
                    String scripted = NEXT_CHAT_RESPONSE.getAndSet(null);
                    if (scripted != null) {
                        return new LlmCompletionResult(scripted, "mock", "gemini-3.5-flash-lite", 200, 180, 120L);
                    }
                    return new LlmCompletionResult(defaultClarifyJson(), "mock", "gemini-3.5-flash-lite", 150, 80, 90L);
                }
                if (userPrompt.contains("<selected_option>")) {
                    return new LlmCompletionResult(detailedItineraryJson(), "mock", "gemini-3.5-flash-lite", 400, 500, 200L);
                }
                return new LlmCompletionResult(threeOptionsJson(), "mock", "gemini-3.5-flash-lite", 300, 400, 150L);
            };
        }
    }

    @Autowired private AccountService accountService;
    @Autowired private AiOptionPlannerService optionPlannerService;
    @Autowired private AiOptionChatService chatService;
    @Autowired private AiDetailedItineraryService detailedItineraryService;
    @Autowired private AiUsageService usageService;
    @Autowired private AiProperties aiProperties;

    @BeforeEach
    void resetState() {
        FAIL_NEXT_LLM.set(false);
        RETURN_MALFORMED_JSON.set(false);
        LLM_CALL_COUNT.set(0);
        LAST_USER_PROMPT.set("");
        NEXT_CHAT_RESPONSE.set(null);
        aiProperties.setChatEnabledRuntime(true);
        aiProperties.setChatCreditCostRuntime(0);
        aiProperties.setChatDailyLimitRuntime(25);
    }

    private UserDto registerUser(String prefix) {
        return accountService.register(new RegisterRequest(
            prefix + " User",
            prefix + "+" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test",
            "TripMateQa!2026"
        ));
    }

    private AiOptionsResponse createBaseGeneration(Long userId) {
        TravelPreferencesRequest req = new TravelPreferencesRequest(
            "Hà Nội", "Đà Lạt", false,
            LocalDate.now().plusDays(14), LocalDate.now().plusDays(16),
            2, 6_000_000L, 3_000_000L,
            "Cặp đôi", 0, 0, "Yên tĩnh",
            List.of("Thiên nhiên", "Ẩm thực"), null, "Cân bằng", "Ít đông đúc",
            null, "Cân đối", List.of("Lưu trú", "Ẩm thực"), true,
            List.of("Homestay"), List.of("Xe máy"),
            null, false, null, null, null, null, null,
            UUID.randomUUID().toString()
        );
        return optionPlannerService.generateThreeOptions(userId, req);
    }

    @Test
    void deterministicCostComparisonUsesZeroLlmCalls() {
        UserDto user = registerUser("costcmp");
        AiOptionsResponse gen = createBaseGeneration(user.id());
        int callsBefore = LLM_CALL_COUNT.get();

        ChatTurnResponseDto res = chatService.sendMessage(user.id(), gen.generationId(), new ChatMessageRequest(
            "all", "So sánh tổng chi phí 3 phương án giúp mình", null, gen.optionsVersion(), UUID.randomUUID().toString()
        ));

        assertEquals("ANSWER", res.responseType());
        assertFalse(res.usedLlm());
        assertEquals(0, res.creditsCharged());
        assertEquals(callsBefore, LLM_CALL_COUNT.get());
        assertTrue(res.reply().contains("Tiết kiệm nhất"));
    }

    @Test
    void multiTurnRefinementApplyReloadUndoAndRestoreOriginal() {
        UserDto user = registerUser("multiturn");
        AiOptionsResponse gen = createBaseGeneration(user.id());
        TravelOptionDto origOpt1 = gen.options().get(0);
        TravelOptionDto origOpt2 = gen.options().get(1);
        TravelOptionDto origOpt3 = gen.options().get(2);

        // Turn 1: Ambiguous cost reduction -> CLARIFY
        NEXT_CHAT_RESPONSE.set(defaultClarifyJson());
        ChatTurnResponseDto turn1 = chatService.sendMessage(user.id(), gen.generationId(), new ChatMessageRequest(
            "opt-2", "Giảm chi phí giúp mình", null, gen.optionsVersion(), UUID.randomUUID().toString()
        ));
        assertEquals("CLARIFY", turn1.responseType());
        assertNull(turn1.proposal());
        assertTrue(turn1.reply().contains("bao nhiêu"));

        // Turn 2: User specifies "< 3 triệu, giữ các điểm tham quan" -> PROPOSAL
        NEXT_CHAT_RESPONSE.set(proposalOpt2BudgetJson());
        ChatTurnResponseDto turn2 = chatService.sendMessage(user.id(), gen.generationId(), new ChatMessageRequest(
            "opt-2", "Dưới 3 triệu, giữ các điểm tham quan", null, gen.optionsVersion(), UUID.randomUUID().toString()
        ));
        assertEquals("PROPOSAL", turn2.responseType());
        assertNotNull(turn2.proposal());
        assertTrue(turn2.proposal().afterTotalVnd() <= 3_000_000L);
        assertEquals(origOpt2.estimatedTotalCost(), turn2.proposal().beforeTotalVnd());

        // Turn 3: Follow-up "Ngày 2 bắt đầu sau 9 giờ nhé" -> preserves BOTH constraints
        NEXT_CHAT_RESPONSE.set(proposalOpt2BothConstraintsJson());
        ChatTurnResponseDto turn3 = chatService.sendMessage(user.id(), gen.generationId(), new ChatMessageRequest(
            "opt-2", "Ngày 2 bắt đầu sau 9 giờ nhé", turn2.proposal().proposalId(), gen.optionsVersion(), UUID.randomUUID().toString()
        ));
        assertEquals("PROPOSAL", turn3.responseType());
        assertNotNull(turn3.proposal());
        assertEquals(2, turn3.activeConstraints().size());

        // Before Apply: opt-2 in DB must STILL be untouched!
        AiOptionsResponse beforeApply = optionPlannerService.getGeneration(user.id(), gen.generationId());
        assertEquals(origOpt2.estimatedTotalCost(), beforeApply.options().get(1).estimatedTotalCost());

        // Apply Turn 3 proposal (0 credit)
        String applyKey = UUID.randomUUID().toString();
        ApplyProposalResponseDto applied = chatService.applyProposal(
            user.id(), gen.generationId(), turn3.proposal().proposalId(),
            new ApplyProposalRequest(gen.optionsVersion(), applyKey)
        );
        assertFalse(applied.idempotentReplay());
        assertEquals("opt-2", applied.appliedOptionId());
        assertNotNull(applied.undoToken());
        assertEquals(gen.optionsVersion() + 1, applied.optionsVersion());

        // Idempotent apply replay
        ApplyProposalResponseDto replayApply = chatService.applyProposal(
            user.id(), gen.generationId(), turn3.proposal().proposalId(),
            new ApplyProposalRequest(gen.optionsVersion(), applyKey)
        );
        assertTrue(replayApply.idempotentReplay());

        // Reload: opt-2 updated, opt-1 & opt-3 untouched!
        AiOptionsResponse afterApply = optionPlannerService.getGeneration(user.id(), gen.generationId());
        assertEquals(origOpt1, afterApply.options().get(0));
        assertEquals(origOpt3, afterApply.options().get(2));
        assertTrue(afterApply.options().get(1).estimatedTotalCost() <= 3_000_000L);
        assertTrue(Boolean.TRUE.equals(afterApply.modifiedOptions().get("opt-2")));

        // Undo restores opt-2 back to original cost
        UndoChatResponseDto undone = chatService.undoLastApply(user.id(), gen.generationId(), new UndoChatRequest(
            "opt-2", applied.undoToken(), afterApply.optionsVersion(), UUID.randomUUID().toString()
        ));
        assertEquals(origOpt2.estimatedTotalCost(), undone.generation().options().get(1).estimatedTotalCost());
    }

    @Test
    void scopeAllSavesCustomOptionWithoutAlteringThreeOriginalsAndAllowsDetailedItinerary() {
        UserDto user = registerUser("customopt");
        AiOptionsResponse gen = createBaseGeneration(user.id());

        NEXT_CHAT_RESPONSE.set(proposalCustomCombinedJson());
        ChatTurnResponseDto turn = chatService.sendMessage(user.id(), gen.generationId(), new ChatMessageRequest(
            "all", "Mình hướng nội, ghép phương án 1 và 3 thành bản yên tĩnh hơn", null, gen.optionsVersion(), UUID.randomUUID().toString()
        ));
        assertEquals("PROPOSAL", turn.responseType());
        assertNotNull(turn.proposal());

        ApplyProposalResponseDto applied = chatService.applyProposal(
            user.id(), gen.generationId(), turn.proposal().proposalId(),
            new ApplyProposalRequest(gen.optionsVersion(), UUID.randomUUID().toString())
        );
        assertEquals("custom-1", applied.appliedOptionId());
        assertEquals(3, applied.generation().options().size());
        assertEquals(1, applied.generation().customOptions().size());
        assertEquals("custom-1", applied.generation().customOptions().getFirst().optionId());

        // Select custom-1 and generate detailed itinerary using existing Phase 02 flow
        AiOptionsResponse selected = optionPlannerService.selectOption(user.id(), gen.generationId(), "custom-1");
        assertEquals("custom-1", selected.selectedOptionId());

        AiItineraryResponse itin = detailedItineraryService.generateDetailedItinerary(
            user.id(), new GenerateItineraryRequest(gen.generationId(), "custom-1", UUID.randomUUID().toString(), false)
        );
        assertEquals("custom-1", itin.selectedOptionId());
        assertEquals(applied.optionsVersion(), itin.optionVersion());
    }

    @Test
    void detailedItineraryCacheDistinguishesOptionVersionAndInjectsConfirmedConstraints() {
        UserDto user = registerUser("cachever");
        AiOptionsResponse gen = createBaseGeneration(user.id());

        // Generate detailed itinerary for opt-2 v1
        AiItineraryResponse v1 = detailedItineraryService.generateDetailedItinerary(
            user.id(), new GenerateItineraryRequest(gen.generationId(), "opt-2", UUID.randomUUID().toString(), false)
        );
        assertFalse(v1.reusedExisting());
        assertEquals(1, v1.optionVersion());

        // Second call without editing reuses v1 (0 credit)
        AiItineraryResponse v1Cached = detailedItineraryService.generateDetailedItinerary(
            user.id(), new GenerateItineraryRequest(gen.generationId(), "opt-2", UUID.randomUUID().toString(), false)
        );
        assertTrue(v1Cached.reusedExisting());
        assertEquals(v1.itineraryId(), v1Cached.itineraryId());

        // Edit & apply opt-2 via chat (bumps optionsVersion -> 2)
        NEXT_CHAT_RESPONSE.set(proposalOpt2BothConstraintsJson());
        ChatTurnResponseDto prop = chatService.sendMessage(user.id(), gen.generationId(), new ChatMessageRequest(
            "opt-2", "Dưới 3 triệu và ngày 2 bắt đầu sau 9 giờ", null, gen.optionsVersion(), UUID.randomUUID().toString()
        ));
        ApplyProposalResponseDto applied = chatService.applyProposal(
            user.id(), gen.generationId(), prop.proposal().proposalId(),
            new ApplyProposalRequest(gen.optionsVersion(), UUID.randomUUID().toString())
        );

        // Generate detailed itinerary again -> MUST NOT reuse stale v1, MUST include confirmed constraints in prompt!
        AiItineraryResponse v2 = detailedItineraryService.generateDetailedItinerary(
            user.id(), new GenerateItineraryRequest(gen.generationId(), "opt-2", UUID.randomUUID().toString(), false)
        );
        assertFalse(v2.reusedExisting());
        assertNotEquals(v1.itineraryId(), v2.itineraryId());
        assertEquals(applied.optionsVersion(), v2.optionVersion());
        assertTrue(LAST_USER_PROMPT.get().contains("<confirmed_chat_constraints>"));
        assertTrue(LAST_USER_PROMPT.get().contains("sau 9:00"));
    }

    @Test
    void enforcesOwnershipVersionConflictIdempotencyErrorRefundAndFeatureToggle() {
        UserDto owner = registerUser("ownersec");
        UserDto attacker = registerUser("attacker");
        AiOptionsResponse gen = createBaseGeneration(owner.id());

        // 1. Cross-account access rejected
        assertThrows(ResourceNotFoundException.class, () -> chatService.loadWorkspace(attacker.id(), gen.generationId()));
        assertThrows(ResourceNotFoundException.class, () -> chatService.sendMessage(
            attacker.id(), gen.generationId(),
            new ChatMessageRequest("opt-1", "Chào", null, 1, UUID.randomUUID().toString())
        ));

        // 2. Idempotent send with same requestId -> 1 LLM call only
        String reqId = UUID.randomUUID().toString();
        NEXT_CHAT_RESPONSE.set(proposalOpt2BudgetJson());
        int callsBefore = LLM_CALL_COUNT.get();
        ChatTurnResponseDto first = chatService.sendMessage(owner.id(), gen.generationId(), new ChatMessageRequest(
            "opt-2", "Dưới 3 triệu nhé", null, gen.optionsVersion(), reqId
        ));
        ChatTurnResponseDto second = chatService.sendMessage(owner.id(), gen.generationId(), new ChatMessageRequest(
            "opt-2", "Dưới 3 triệu nhé", null, gen.optionsVersion(), reqId
        ));
        assertFalse(first.idempotentReplay());
        assertTrue(second.idempotentReplay());
        assertEquals(callsBefore + 1, LLM_CALL_COUNT.get());

        // 3. Stale expectedOptionsVersion -> 409 VERSION_CONFLICT
        BusinessException conflict = assertThrows(BusinessException.class, () -> chatService.applyProposal(
            owner.id(), gen.generationId(), first.proposal().proposalId(),
            new ApplyProposalRequest(999, UUID.randomUUID().toString())
        ));
        assertEquals(HttpStatus.CONFLICT, conflict.getStatus());
        assertEquals("VERSION_CONFLICT", conflict.getCode());

        // 4. Discard leaves option untouched
        chatService.discardProposal(owner.id(), gen.generationId(), first.proposal().proposalId());
        ChatWorkspaceStateDto wsAfterDiscard = chatService.loadWorkspace(owner.id(), gen.generationId());
        assertNull(wsAfterDiscard.threads().get("opt-2").pendingProposal());

        // 5. Credit refund on 503 error when chatCreditCost > 0
        aiProperties.setChatCreditCostRuntime(1);
        int creditsBefore = usageService.getQuotaStatus(owner.id()).creditsRemaining();
        FAIL_NEXT_LLM.set(true);
        assertThrows(BusinessException.class, () -> chatService.sendMessage(
            owner.id(), gen.generationId(),
            new ChatMessageRequest("opt-1", "Thử lỗi 503", null, gen.optionsVersion(), UUID.randomUUID().toString())
        ));
        assertEquals(creditsBefore, usageService.getQuotaStatus(owner.id()).creditsRemaining());

        // 6. Malformed JSON rejected safely & credit refunded
        RETURN_MALFORMED_JSON.set(true);
        assertThrows(BusinessException.class, () -> chatService.sendMessage(
            owner.id(), gen.generationId(),
            new ChatMessageRequest("opt-1", "Thử JSON lỗi", null, gen.optionsVersion(), UUID.randomUUID().toString())
        ));
        assertEquals(creditsBefore, usageService.getQuotaStatus(owner.id()).creditsRemaining());
        RETURN_MALFORMED_JSON.set(false);

        // 7. Feature flag AI_CHAT_ENABLED=false disables chat cleanly
        aiProperties.setChatEnabledRuntime(false);
        BusinessException disabled = assertThrows(BusinessException.class, () -> chatService.sendMessage(
            owner.id(), gen.generationId(),
            new ChatMessageRequest("opt-1", "Xin chào", null, gen.optionsVersion(), UUID.randomUUID().toString())
        ));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, disabled.getStatus());
        assertEquals("AI_CHAT_DISABLED", disabled.getCode());
    }

    private static String defaultClarifyJson() {
        return """
            {
              "responseType": "CLARIFY",
              "reply": "Bạn muốn giảm tổng chi phí cho cả nhóm xuống bao nhiêu?",
              "suggestions": ["Dưới 3 triệu, giữ các điểm tham quan", "Dưới 4 triệu, giữ chỗ ở đẹp"],
              "activeConstraints": [],
              "summaryUpdate": "Hỏi mức ngân sách mục tiêu cho phương án 2",
              "proposal": null
            }
            """;
    }

    private static String proposalOpt2BudgetJson() {
        return """
            {
              "responseType": "PROPOSAL",
              "reply": "Mình đã tối ưu Phương án 2 xuống dưới 3 triệu VND mà vẫn giữ nguyên các điểm tham quan chính.",
              "suggestions": ["Ngày 2 bắt đầu sau 9 giờ nhé", "Áp dụng bản này"],
              "activeConstraints": ["Tổng chi phí nhóm dưới 3.000.000 VND, giữ các điểm tham quan chính"],
              "summaryUpdate": "Tối ưu phương án 2 dưới 3 triệu",
              "proposal": {
                "title": "Phương án 2 tiết kiệm dưới 3 triệu",
                "summary": "Tối ưu lưu trú và ăn uống địa phương để đưa tổng chi phí dưới 3 triệu.",
                "reasoning": "Đáp ứng đúng mục tiêu dưới 3 triệu và giữ trọn các điểm tham quan.",
                "changes": [
                  { "label": "Lưu trú", "before": "Khách sạn trung tâm 1.800.000 ₫", "after": "Homestay sạch đẹp 900.000 ₫" },
                  { "label": "Ăn uống", "before": "Nhà hàng 1.400.000 ₫", "after": "Quán đặc sản địa phương 800.000 ₫" }
                ],
                "preserved": ["Giữ nguyên các điểm tham quan chính"],
                "warnings": ["Chi phí là ước tính tham khảo"],
                "proposedOption": {
                  "optionId": "opt-2",
                  "title": "Khám phá Đà Lạt tiết kiệm (dưới 3 triệu)",
                  "description": "Giữ trọn điểm tham quan nổi bật với chi phí tối ưu.",
                  "travelStyle": "Khám phá tiết kiệm",
                  "pace": "Cân bằng",
                  "restLevel": "Nghỉ trưa linh hoạt",
                  "highlights": ["Hồ Tuyền Lâm", "Đồi chè Cầu Đất", "Chợ đêm Đà Lạt"],
                  "budgetBreakdown": {
                    "accommodation": 900000,
                    "transportation": 400000,
                    "food": 800000,
                    "attractions": 350000,
                    "entertainment": 150000,
                    "shopping": 100000,
                    "other": 50000,
                    "reserve": 150000
                  },
                  "suggestedActivities": ["Hồ Tuyền Lâm", "Đồi chè Cầu Đất", "Quảng trường Lâm Viên"],
                  "dailyOverview": ["Ngày 1: Check-in homestay & dạo Hồ Xuân Hương", "Ngày 2: Đồi chè Cầu Đất & Hồ Tuyền Lâm", "Ngày 3: Cà phê sáng và trở về"],
                  "advantages": ["Dưới 3 triệu cho cả nhóm", "Giữ đủ điểm tham quan"],
                  "tradeOffs": ["Homestay đơn giản hơn khách sạn"],
                  "matchingReasons": ["Đúng ngân sách mới người dùng yêu cầu"],
                  "warnings": ["Giá ước tính tham khảo"]
                }
              }
            }
            """;
    }

    private static String proposalOpt2BothConstraintsJson() {
        return """
            {
              "responseType": "PROPOSAL",
              "reply": "Mình đã cập nhật bản nháp: giữ ngân sách dưới 3 triệu, giữ điểm tham quan và dời Ngày 2 bắt đầu sau 9:00.",
              "suggestions": ["Áp dụng bản này", "Bỏ bản nháp"],
              "activeConstraints": [
                "Tổng chi phí nhóm dưới 3.000.000 VND, giữ các điểm tham quan chính",
                "Ngày 2 bắt đầu sau 9:00"
              ],
              "summaryUpdate": "Phương án 2 dưới 3 triệu và ngày 2 bắt đầu sau 9h",
              "proposal": {
                "title": "Phương án 2 dưới 3 triệu & Ngày 2 sau 9:00",
                "summary": "Giữ ngân sách dưới 3 triệu và dời lịch Ngày 2 bắt đầu từ 09:30.",
                "reasoning": "Giữ đồng thời cả hai điều kiện ngân sách và giờ giấc.",
                "changes": [
                  { "label": "Giờ bắt đầu Ngày 2", "before": "Khởi hành 07:30", "after": "Bắt đầu sau 9:00 (09:30)" }
                ],
                "preserved": ["Tổng chi phí dưới 3 triệu", "Giữ nguyên các điểm tham quan chính"],
                "warnings": ["Chi phí là ước tính tham khảo"],
                "proposedOption": {
                  "optionId": "opt-2",
                  "title": "Khám phá Đà Lạt tiết kiệm & sáng thư thả",
                  "description": "Giữ trọn điểm tham quan với chi phí dưới 3 triệu và Ngày 2 bắt đầu sau 9:00.",
                  "travelStyle": "Khám phá tiết kiệm",
                  "pace": "Thư giãn",
                  "restLevel": "Sáng ngủ đủ giấc, Ngày 2 khởi hành sau 9:00",
                  "highlights": ["Hồ Tuyền Lâm", "Đồi chè Cầu Đất", "Chợ đêm Đà Lạt"],
                  "budgetBreakdown": {
                    "accommodation": 900000,
                    "transportation": 400000,
                    "food": 800000,
                    "attractions": 350000,
                    "entertainment": 150000,
                    "shopping": 100000,
                    "other": 50000,
                    "reserve": 150000
                  },
                  "suggestedActivities": ["Hồ Tuyền Lâm", "Đồi chè Cầu Đất sau 9h", "Quảng trường Lâm Viên"],
                  "dailyOverview": ["Ngày 1: Check-in homestay & dạo Hồ Xuân Hương", "Ngày 2: Bắt đầu sau 9:00 tham quan Đồi chè & Hồ Tuyền Lâm", "Ngày 3: Cà phê sáng và trở về"],
                  "advantages": ["Dưới 3 triệu", "Không phải dậy sớm ngày 2"],
                  "tradeOffs": ["Lịch ngày 2 gọn hơn một chút"],
                  "matchingReasons": ["Giữ đúng cả 2 điều kiện đã chốt"],
                  "warnings": ["Giá ước tính tham khảo"]
                }
              }
            }
            """;
    }

    private static String proposalCustomCombinedJson() {
        return """
            {
              "responseType": "PROPOSAL",
              "reply": "Mình đã thiết kế một hướng riêng yên tĩnh cho người hướng nội, kết hợp chất nghỉ dưỡng của Phương án 1 và ẩm thực nhẹ nhàng của Phương án 3.",
              "suggestions": ["Lưu bản riêng này", "Giảm thêm chi phí bản này"],
              "activeConstraints": ["Không gian yên tĩnh cho người hướng nội, tránh điểm quá đông"],
              "summaryUpdate": "Đề xuất bản riêng yên tĩnh kết hợp PA1 và PA3",
              "proposal": {
                "title": "Đà Lạt Ẩn Mình & Ẩm Thực Chậm",
                "summary": "Kết hợp nghỉ dưỡng rừng thông yên tĩnh và trải nghiệm ẩm thực bản địa ít đông.",
                "reasoning": "Phù hợp người hướng nội muốn tránh đám đông.",
                "changes": [
                  { "label": "Hướng mới", "before": null, "after": "Kết hợp nghỉ dưỡng rừng thông (PA1) + ẩm thực bản địa (PA3)" }
                ],
                "preserved": ["3 phương án ban đầu vẫn giữ nguyên"],
                "warnings": ["Chi phí ước tính tham khảo"],
                "proposedOption": {
                  "optionId": "custom-new",
                  "title": "Đà Lạt Ẩn Mình & Ẩm Thực Chậm",
                  "description": "Chuyến đi nhẹ nhàng cho người hướng nội, ưu tiên rừng thông và quán nhỏ yên tĩnh.",
                  "travelStyle": "Nghỉ dưỡng yên tĩnh",
                  "pace": "Thư giãn",
                  "restLevel": "Nhiều thời gian nghỉ (4h/ngày)",
                  "highlights": ["Rừng thông Hồ Tuyền Lâm sáng sớm", "Cà phê ven đồi vắng khách", "Lẩu gà lá é quán bản địa"],
                  "budgetBreakdown": {
                    "accommodation": 1400000,
                    "transportation": 500000,
                    "food": 1000000,
                    "attractions": 300000,
                    "entertainment": 100000,
                    "shopping": 150000,
                    "other": 100000,
                    "reserve": 350000
                  },
                  "suggestedActivities": ["Đọc sách bên hồ", "Tản bộ rừng thông", "Ẩm thực bản địa"],
                  "dailyOverview": ["Ngày 1: Nhận homestay rừng thông & nghỉ ngơi", "Ngày 2: Dạo Hồ Tuyền Lâm vắng khách & cà phê chậm", "Ngày 3: Ăn sáng nhẹ & trở về"],
                  "advantages": ["Rất yên tĩnh", "Ít di chuyển"],
                  "tradeOffs": ["Không đi các điểm check-in đông đúc"],
                  "matchingReasons": ["Thiết kế riêng cho người hướng nội"],
                  "warnings": ["Giá ước tính tham khảo"]
                }
              }
            }
            """;
    }

    private static String threeOptionsJson() {
        return """
            {
              "destination": "Đà Lạt",
              "options": [
                {
                  "optionId": "opt-1",
                  "title": "Đà Lạt Chữa Lành Ven Hồ",
                  "description": "Nghỉ dưỡng nhẹ nhàng ven Hồ Tuyền Lâm.",
                  "travelStyle": "Nghỉ dưỡng",
                  "pace": "Thư giãn",
                  "restLevel": "Nhiều thời gian nghỉ",
                  "highlights": ["Hồ Tuyền Lâm", "Thiền viện Trúc Lâm", "Cà phê đồi thông"],
                  "budgetBreakdown": {"accommodation": 1600000, "transportation": 500000, "food": 1000000, "attractions": 300000, "entertainment": 100000, "shopping": 150000, "other": 100000, "reserve": 350000},
                  "suggestedActivities": ["Chèo SUP", "Cà phê sáng", "Tản bộ"],
                  "dailyOverview": ["Ngày 1: Nhận phòng", "Ngày 2: Hồ Tuyền Lâm", "Ngày 3: Về"],
                  "advantages": ["Yên tĩnh"], "tradeOffs": ["Ít điểm sôi động"], "matchingReasons": ["Hợp nghỉ dưỡng"], "warnings": ["Ước tính"]
                },
                {
                  "optionId": "opt-2",
                  "title": "Đà Lạt Khám Phá Kinh Điển",
                  "description": "Đi đủ các điểm biểu tượng của Đà Lạt.",
                  "travelStyle": "Khám phá",
                  "pace": "Cân bằng",
                  "restLevel": "Nghỉ trưa linh hoạt",
                  "highlights": ["Đồi chè Cầu Đất", "Hồ Tuyền Lâm", "Chợ đêm Đà Lạt"],
                  "budgetBreakdown": {"accommodation": 1800000, "transportation": 600000, "food": 1400000, "attractions": 500000, "entertainment": 200000, "shopping": 200000, "other": 100000, "reserve": 400000},
                  "suggestedActivities": ["Đồi chè", "Hồ Tuyền Lâm", "Chợ đêm"],
                  "dailyOverview": ["Ngày 1: Trung tâm", "Ngày 2: Đồi chè & Hồ Tuyền Lâm", "Ngày 3: Về"],
                  "advantages": ["Đầy đủ điểm đẹp"], "tradeOffs": ["Chi phí nhỉnh hơn"], "matchingReasons": ["Cân bằng"], "warnings": ["Ước tính"]
                },
                {
                  "optionId": "opt-3",
                  "title": "Đà Lạt Ẩm Thực & Bản Địa",
                  "description": "Trải nghiệm đặc sản và góc phố cổ Đà Lạt.",
                  "travelStyle": "Ẩm thực",
                  "pace": "Cân bằng",
                  "restLevel": "Thoải mái",
                  "highlights": ["Bánh căn", "Lẩu gà lá é", "Ga Đà Lạt"],
                  "budgetBreakdown": {"accommodation": 1200000, "transportation": 450000, "food": 1200000, "attractions": 250000, "entertainment": 100000, "shopping": 150000, "other": 100000, "reserve": 300000},
                  "suggestedActivities": ["Food tour", "Ga Đà Lạt", "Cà phê vợt"],
                  "dailyOverview": ["Ngày 1: Ẩm thực tối", "Ngày 2: Ga Đà Lạt & quán ngon", "Ngày 3: Về"],
                  "advantages": ["Tiết kiệm nhất"], "tradeOffs": ["Ít hoạt động ngoài trời"], "matchingReasons": ["Hợp ẩm thực"], "warnings": ["Ước tính"]
                }
              ]
            }
            """;
    }

    private static String detailedItineraryJson() {
        LocalDate d1 = LocalDate.now().plusDays(14);
        return """
            {
              "title": "Lịch trình Đà Lạt chi tiết",
              "description": "Lịch trình cá nhân hóa theo ràng buộc đã chốt.",
              "budget": {"accommodation": 900000, "outboundTransport": 300000, "localTransport": 100000, "reserve": 150000},
              "days": [
                {
                  "dayNumber": 1, "date": "%s", "title": "Đến Đà Lạt", "description": "Nhận phòng",
                  "accommodationSuggestion": "Homestay gần trung tâm", "transportationSummary": "Xe máy",
                  "activities": [
                    {"activityId": "d1-a1", "title": "Nhận phòng & nghỉ ngơi", "category": "Lưu trú", "description": "Check-in", "placeName": "Homestay Đà Lạt", "address": "Đà Lạt", "latitude": null, "longitude": null, "startTime": "14:00", "endTime": "16:00", "durationMinutes": 120, "estimatedCost": 0, "costBasis": "FIXED", "transportationSuggestion": "Taxi", "travelTimeMinutes": 15, "recommendationReason": "Nghỉ ngơi", "preparationNotes": "Kiểm tra giờ check-in", "verificationStatus": "UNVERIFIED", "alternativeSuggestions": []}
                  ]
                },
                {
                  "dayNumber": 2, "date": "%s", "title": "Khám phá sau 9:00", "description": "Khởi hành muộn",
                  "accommodationSuggestion": "Homestay gần trung tâm", "transportationSummary": "Xe máy",
                  "activities": [
                    {"activityId": "d2-a1", "title": "Tham quan Hồ Tuyền Lâm", "category": "Tham quan", "description": "Dạo hồ", "placeName": "Hồ Tuyền Lâm", "address": "Đà Lạt", "latitude": null, "longitude": null, "startTime": "09:30", "endTime": "11:30", "durationMinutes": 120, "estimatedCost": 150000, "costBasis": "PER_GROUP", "transportationSuggestion": "Xe máy", "travelTimeMinutes": 20, "recommendationReason": "Bắt đầu sau 9:00 theo yêu cầu", "preparationNotes": "Kiểm tra thời tiết", "verificationStatus": "UNVERIFIED", "alternativeSuggestions": []}
                  ]
                },
                {
                  "dayNumber": 3, "date": "%s", "title": "Cà phê & trở về", "description": "Thư thả",
                  "accommodationSuggestion": "Trả phòng", "transportationSummary": "Taxi",
                  "activities": [
                    {"activityId": "d3-a1", "title": "Cà phê sáng", "category": "Ăn uống", "description": "Thưởng thức cà phê", "placeName": "Quán cà phê đồi thông", "address": "Đà Lạt", "latitude": null, "longitude": null, "startTime": "08:30", "endTime": "10:00", "durationMinutes": 90, "estimatedCost": 120000, "costBasis": "PER_GROUP", "transportationSuggestion": "Đi bộ", "travelTimeMinutes": 5, "recommendationReason": "Thư giãn", "preparationNotes": "Ước tính", "verificationStatus": "UNVERIFIED", "alternativeSuggestions": []}
                  ]
                }
              ],
              "warnings": []
            }
            """.formatted(d1, d1.plusDays(1), d1.plusDays(2));
    }
}
