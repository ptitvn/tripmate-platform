package vn.tripmate.ai.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import vn.tripmate.ai.action.AiActionDtos.ActionProposalDto;
import vn.tripmate.ai.action.AiActionService;
import vn.tripmate.ai.config.AiProperties;
import vn.tripmate.ai.dto.GlobalAiAssistantDtos.*;
import vn.tripmate.ai.entity.AiAssistantConversation;
import vn.tripmate.ai.entity.AiAssistantMessage;
import vn.tripmate.ai.prompt.PromptBuilder;
import vn.tripmate.ai.provider.LlmClient;
import vn.tripmate.ai.provider.LlmCompletionResult;
import vn.tripmate.ai.repository.AiAssistantConversationRepository;
import vn.tripmate.ai.repository.AiAssistantMessageRepository;
import vn.tripmate.ai.repository.AiChatMessageRepository;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.exception.ResourceNotFoundException;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class GlobalAiAssistantService {
    private static final Logger log = LoggerFactory.getLogger(GlobalAiAssistantService.class);
    private static final int RECENT_TURNS_WINDOW_WITH_SUMMARY = 4;
    private static final int RECENT_TURNS_WINDOW_NO_SUMMARY = 6;
    private static final Set<String> ALLOWED_NAV_HREFS = Set.of(
        "/app/ai-planner", "/app/trips", "/app/explore", "/app/map", "/app/stays",
        "/app/budget", "/app/split", "/app/checklist", "/app/billing/credits",
        "/app/profile", "/app/settings", "/ai-history", "/explore", "/map", "/stays"
    );

    private final AiAssistantConversationRepository conversationRepo;
    private final AiAssistantMessageRepository messageRepo;
    private final AiChatMessageRepository optionChatMessageRepo;
    private final TripMateGuideCatalog guideCatalog;
    private final AiAssistantDataToolService dataToolService;
    private final AiActionService actionService;
    private final AiCostGuardService costGuard;
    private final AiUsageService usageService;
    private final PromptBuilder promptBuilder;
    private final LlmClient llmClient;
    private final AiProperties props;
    private final ObjectMapper objectMapper;

    public GlobalAiAssistantService(
        AiAssistantConversationRepository conversationRepo,
        AiAssistantMessageRepository messageRepo,
        AiChatMessageRepository optionChatMessageRepo,
        TripMateGuideCatalog guideCatalog,
        AiAssistantDataToolService dataToolService,
        AiActionService actionService,
        AiCostGuardService costGuard,
        AiUsageService usageService,
        PromptBuilder promptBuilder,
        LlmClient llmClient,
        AiProperties props,
        ObjectMapper objectMapper
    ) {
        this.conversationRepo = conversationRepo;
        this.messageRepo = messageRepo;
        this.optionChatMessageRepo = optionChatMessageRepo;
        this.guideCatalog = guideCatalog;
        this.dataToolService = dataToolService;
        this.actionService = actionService;
        this.costGuard = costGuard;
        this.usageService = usageService;
        this.promptBuilder = promptBuilder;
        this.llmClient = llmClient;
        this.props = props;
        this.objectMapper = objectMapper;
    }

    public List<TripChoiceDto> listAccessibleTrips(Long userId) {
        return dataToolService.listAccessibleTrips(userId);
    }

    public PublicGuideOverviewDto getPublicGuideOverview() {
        return new PublicGuideOverviewDto(
            props.isEnabled() && props.isChatEnabled(),
            props.getChatCreditCost(),
            props.getChatDailyLimit(),
            guideCatalog.getPublicTopics()
        );
    }

    /**
     * Dành cho khách chưa đăng nhập: trả lời miễn phí bằng danh mục hướng dẫn nội bộ (0 LLM call).
     * Nếu câu hỏi cần AI tự do hoặc dữ liệu tài khoản -> trả về requiresAuth = true, mời đăng nhập quay lại đúng trang.
     */
    public PublicGuideAskResponseDto askPublicGuide(PublicGuideAskRequest req) {
        if (!props.isEnabled() || !props.isChatEnabled()) {
            throw new BusinessException(HttpStatus.SERVICE_UNAVAILABLE, "AI_CHAT_DISABLED", "Trợ lý AI hiện đang tạm tắt.");
        }
        Optional<TripMateGuideCatalog.GuideMatch> match = guideCatalog.matchWebsiteGuide(req.message());
        if (match.isPresent()) {
            TripMateGuideCatalog.GuideMatch m = match.get();
            return new PublicGuideAskResponseDto(true, false, m.answer(), m.navActions(), m.suggestions());
        }
        return new PublicGuideAskResponseDto(
            false,
            true,
            "Để trò chuyện tự do với trợ lý Gemini AI, dịch ngoại ngữ, lên ý tưởng du lịch và lưu lịch sử hội thoại theo tài khoản, bạn vui lòng đăng nhập TripMate AI (sau khi đăng nhập hệ thống sẽ đưa bạn quay lại đúng trang hiện tại).",
            List.of(),
            List.of("Mời bạn vào nhóm ở đâu?", "Cách lập lịch trình bằng AI Travel Planner?", "Tìm chỗ ở theo ngân sách thế nào?")
        );
    }

    @Transactional(readOnly = true)
    public AssistantWorkspaceDto loadWorkspace(Long userId) {
        List<AiAssistantConversation> rawConvs = conversationRepo
            .findTop20ByUserIdAndDeletedByUserFalseOrderByUpdatedAtDesc(userId);
        Map<String, String> previewByConvId = new HashMap<>();
        if (!rawConvs.isEmpty()) {
            List<String> ids = rawConvs.stream().map(AiAssistantConversation::getId).toList();
            for (AiAssistantMessage m : messageRepo.findByConversationIdInOrderByCreatedAtDesc(ids)) {
                previewByConvId.putIfAbsent(m.getConversationId(), truncate(m.getContent() != null ? m.getContent().replaceAll("\\s+", " ").trim() : "", 110));
            }
        }
        List<ConversationSummaryDto> convs = rawConvs.stream()
            .map(c -> new ConversationSummaryDto(
                c.getId(), c.getScopeType(), c.getScopeId(), c.getTitle(), c.getLastPagePath(), c.getUpdatedAt(), previewByConvId.get(c.getId())
            ))
            .toList();

        return new AssistantWorkspaceDto(
            props.isEnabled() && props.isChatEnabled(),
            props.getChatCreditCost(),
            countTotalChatDailyUsed(userId),
            props.getChatDailyLimit(),
            usageService.getQuotaStatus(userId).creditsRemaining(),
            convs
        );
    }

    @Transactional
    public ConversationDetailDto createConversation(Long userId, CreateConversationRequest req) {
        String scopeType = normalizeScopeType(req != null ? req.scopeType() : null);
        String scopeId = req != null && req.scopeId() != null && !req.scopeId().isBlank() ? req.scopeId().strip() : null;
        if ("GENERAL".equals(scopeType)) scopeId = null;
        String title = req != null && req.title() != null && !req.title().isBlank()
            ? truncate(req.title().strip(), 180)
            : ("TRIP".equals(scopeType) ? "Hỏi về chuyến đi" : "Hỏi chung");
        String pagePath = sanitizePagePath(req != null ? req.pagePath() : null);

        AiAssistantConversation conv = conversationRepo.saveAndFlush(
            new AiAssistantConversation(UUID.randomUUID().toString(), userId, scopeType, scopeId, title, pagePath)
        );
        return toDetailDto(conv, List.of());
    }

    @Transactional(readOnly = true)
    public ConversationDetailDto getConversation(Long userId, String conversationId) {
        AiAssistantConversation conv = requireConversation(userId, conversationId);
        List<AssistantMessageDto> msgs = messageRepo.findByConversationIdOrderByCreatedAtAsc(conv.getId())
            .stream()
            .map(this::toMessageDto)
            .toList();
        return toDetailDto(conv, msgs);
    }

    @Transactional
    public ConversationSummaryDto renameConversation(Long userId, String conversationId, RenameConversationRequest req) {
        AiAssistantConversation conv = requireConversation(userId, conversationId);
        String nextTitle = truncate(req.title().strip(), 180);
        conv.updateMemory(nextTitle, conv.getSummaryText(), conv.getConstraintsJson(), conv.getLastPagePath());
        conversationRepo.saveAndFlush(conv);
        return new ConversationSummaryDto(
            conv.getId(), conv.getScopeType(), conv.getScopeId(), conv.getTitle(), conv.getLastPagePath(), conv.getUpdatedAt()
        );
    }

    @Transactional
    public void deleteConversation(Long userId, String conversationId) {
        AiAssistantConversation conv = requireConversation(userId, conversationId);
        conv.markDeletedByUser();
        conversationRepo.saveAndFlush(conv);
    }

    public GlobalChatTurnResponseDto sendMessage(Long userId, SendGlobalMessageRequest req) {
        if (!props.isEnabled() || !props.isChatEnabled()) {
            throw new BusinessException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "AI_CHAT_DISABLED",
                "Trợ lý AI hiện đang tạm tắt. Bạn vẫn có thể sử dụng toàn bộ chức năng lập lịch trình và quản lý chuyến đi bình thường."
            );
        }

        String userText = req.message().strip();
        String requestId = req.requestId().strip();
        String scopeType = normalizeScopeType(req.scopeType());
        String scopeId = req.scopeId() != null && !req.scopeId().isBlank() ? req.scopeId().strip() : null;
        if ("GENERAL".equals(scopeType)) scopeId = null;
        String pagePath = sanitizePagePath(req.pagePath());

        AiAssistantConversation conv;
        if (req.conversationId() != null && !req.conversationId().isBlank()) {
            conv = requireConversation(userId, req.conversationId().strip());
        } else {
            String initialTitle = truncate(userText, 52);
            conv = conversationRepo.saveAndFlush(
                new AiAssistantConversation(UUID.randomUUID().toString(), userId, scopeType, scopeId, initialTitle, pagePath)
            );
        }

        // 1. Idempotency replay check (prevents duplicate LLM call or double charge)
        Optional<AiAssistantMessage> existingReply = messageRepo
            .findByConversationIdAndRoleAndRequestId(conv.getId(), "assistant", requestId);
        if (existingReply.isPresent()) {
            AiAssistantMessage m = existingReply.get();
            ActionProposalDto replayedProp = m.getActionProposalId() != null
                ? actionService.findProposalDto(userId, m.getActionProposalId()).orElse(null)
                : null;
            return new GlobalChatTurnResponseDto(
                conv.getId(), conv.getTitle(), conv.getScopeType(), conv.getScopeId(),
                m.getSourceType() != null ? m.getSourceType() : "GEMINI",
                m.getContent(),
                readStringList(m.getSuggestionsJson()),
                readNavActions(m.getNavActionsJson()),
                readStringList(conv.getConstraintsJson()),
                m.isUsedLlm(),
                m.getCreditsCharged(),
                usageService.getQuotaStatus(userId).creditsRemaining(),
                countTotalChatDailyUsed(userId),
                props.getChatDailyLimit(),
                true,
                readDataCards(m.getDataCardsJson()),
                readTripChoices(m.getTripChoicesJson()),
                replayedProp
            );
        }

        // 2. Deterministic verified website guide fast-path (0 LLM call, 0 Credit)
        Optional<TripMateGuideCatalog.GuideMatch> guideMatch = guideCatalog.matchWebsiteGuide(userText);
        if (guideMatch.isPresent()) {
            TripMateGuideCatalog.GuideMatch gm = guideMatch.get();
            saveTurnMessages(conv, userId, requestId, userText, "GUIDE", gm.answer(), gm.suggestions(), gm.navActions(), false, 0, null, null, 0L);
            conv.updateMemory(null, conv.getSummaryText(), conv.getConstraintsJson(), pagePath);
            conversationRepo.saveAndFlush(conv);
            return new GlobalChatTurnResponseDto(
                conv.getId(), conv.getTitle(), conv.getScopeType(), conv.getScopeId(),
                "GUIDE", gm.answer(), gm.suggestions(), gm.navActions(),
                readStringList(conv.getConstraintsJson()),
                false, 0,
                usageService.getQuotaStatus(userId).creditsRemaining(),
                countTotalChatDailyUsed(userId),
                props.getChatDailyLimit(),
                false
            );
        }

        // 2a-pre. Phase 12 Confirmed Action Proposal Flow (Add Checklist / Add Activity / Multi-turn refinement)
        String effectiveScopeType = req.scopeType() != null && !req.scopeType().isBlank() ? scopeType : conv.getScopeType();
        String effectiveScopeId = scopeId != null ? scopeId : conv.getScopeId();
        AiActionService.ActionTurnOutcome actionOutcome = actionService.tryHandleActionIntent(
            userId, conv.getId(), effectiveScopeType, effectiveScopeId, req.activeDayNumber(), userText
        );
        if (actionOutcome.handled()) {
            saveTurnMessages(
                conv, userId, requestId, userText, "ACTION",
                actionOutcome.reply(), actionOutcome.suggestions(), actionOutcome.navActions(),
                false, 0, null, null, 0L,
                List.of(),
                actionOutcome.tripChoices(),
                actionOutcome.proposal() != null ? actionOutcome.proposal().proposalId() : null
            );
            conv.updateMemory(null, conv.getSummaryText(), conv.getConstraintsJson(), pagePath);
            conversationRepo.saveAndFlush(conv);
            return new GlobalChatTurnResponseDto(
                conv.getId(), conv.getTitle(), conv.getScopeType(), conv.getScopeId(),
                "ACTION", actionOutcome.reply(), actionOutcome.suggestions(), actionOutcome.navActions(),
                readStringList(conv.getConstraintsJson()),
                false, 0,
                usageService.getQuotaStatus(userId).creditsRemaining(),
                countTotalChatDailyUsed(userId),
                props.getChatDailyLimit(),
                false,
                List.of(),
                actionOutcome.tripChoices(),
                actionOutcome.proposal()
            );
        }

        // 2a. Phase 11 Read-Only Real Data Tool Resolution (0 LLM call for direct queries; minimal sanitized context for Gemini analysis)
        AiAssistantDataToolService.DataResolution dataRes = dataToolService.resolve(
            userId, effectiveScopeType, effectiveScopeId, req.activeDayNumber(), userText
        );
        if (dataRes.kind() == AiAssistantDataToolService.DataResolution.ResolutionKind.DIRECT_BACKEND_ANSWER) {
            saveTurnMessages(
                conv, userId, requestId, userText, "DATA",
                dataRes.directReply(), dataRes.suggestions(), dataRes.navActions(),
                false, 0, null, null, 0L,
                dataRes.dataCards(),
                dataRes.tripChoices(),
                null
            );
            conv.updateMemory(null, conv.getSummaryText(), conv.getConstraintsJson(), pagePath);
            conversationRepo.saveAndFlush(conv);
            return new GlobalChatTurnResponseDto(
                conv.getId(), conv.getTitle(), conv.getScopeType(), conv.getScopeId(),
                "DATA", dataRes.directReply(), dataRes.suggestions(), dataRes.navActions(),
                readStringList(conv.getConstraintsJson()),
                false, 0,
                usageService.getQuotaStatus(userId).creditsRemaining(),
                countTotalChatDailyUsed(userId),
                props.getChatDailyLimit(),
                false,
                dataRes.dataCards(),
                dataRes.tripChoices()
            );
        }

        // 2b. Per-user private cache lookup (skip cache for live trip analysis so fresh edits are always reflected!)
        boolean isTripAnalysis = dataRes.kind() == AiAssistantDataToolService.DataResolution.ResolutionKind.GEMINI_ANALYSIS;
        List<String> activeConstraints = readStringList(conv.getConstraintsJson());
        String privateCacheKey = conv.getScopeType() + "|" + String.join(";", activeConstraints) + "|" + userText;
        if (!isTripAnalysis) {
            Optional<ParsedGlobalTurn> cachedTurn = costGuard.getPrivateCache(
                userId, "global-chat", privateCacheKey, ParsedGlobalTurn.class
            );
            if (cachedTurn.isPresent()) {
                ParsedGlobalTurn ct = cachedTurn.get();
                saveTurnMessages(conv, userId, requestId, userText, "CACHE", ct.reply(), ct.suggestions(), ct.navActions(), false, 0, 0, 0, 0L);
                conv.updateMemory(null, conv.getSummaryText(), conv.getConstraintsJson(), pagePath);
                conversationRepo.saveAndFlush(conv);
                return new GlobalChatTurnResponseDto(
                    conv.getId(), conv.getTitle(), conv.getScopeType(), conv.getScopeId(),
                    "CACHE", ct.reply(), ct.suggestions(), ct.navActions(),
                    activeConstraints,
                    false, 0,
                    usageService.getQuotaStatus(userId).creditsRemaining(),
                    countTotalChatDailyUsed(userId),
                    props.getChatDailyLimit(),
                    false
                );
            }
        }

        // 3. Enforce shared daily chat LLM limit (10 tin/người/ngày, đồng bộ mốc reset Google) + optional credit policy
        int dailyUsed = countTotalChatDailyUsed(userId);
        if (dailyUsed >= props.getChatDailyLimit()) {
            throw new BusinessException(
                HttpStatus.TOO_MANY_REQUESTS,
                "AI_CHAT_DAILY_LIMIT_EXCEEDED",
                "Bạn đã sử dụng hết " + props.getChatDailyLimit() + " lượt chat AI hôm nay. "
                    + "Bạn vẫn có thể tra cứu hướng dẫn sử dụng miễn phí và dùng toàn bộ chức năng quản lý chuyến đi bình thường."
            );
        }

        int chatCost = props.getChatCreditCost();
        String chargeRef = "gchat:" + conv.getId() + ":" + requestId;
        int creditsRemaining;
        boolean creditReserved = false;
        long startMs = System.currentTimeMillis();
        try {
            if (chatCost > 0) {
                creditsRemaining = usageService.reserveCreditOrThrow(userId, chatCost, chargeRef);
                creditReserved = true;
            } else {
                creditsRemaining = usageService.getQuotaStatus(userId).creditsRemaining();
            }

            // 4. Build minimal token-optimized context (use summary + smaller 4-turn window when summary exists)
            List<AiAssistantMessage> allMsgs = messageRepo.findByConversationIdOrderByCreatedAtAsc(conv.getId());
            int window = (conv.getSummaryText() != null && !conv.getSummaryText().isBlank())
                ? RECENT_TURNS_WINDOW_WITH_SUMMARY
                : RECENT_TURNS_WINDOW_NO_SUMMARY;
            List<String> recentTurns = new ArrayList<>();
            int startIdx = Math.max(0, allMsgs.size() - window);
            for (int i = startIdx; i < allMsgs.size(); i++) {
                AiAssistantMessage m = allMsgs.get(i);
                recentTurns.add(("user".equals(m.getRole()) ? "Người dùng: " : "Trợ lý: ") + truncate(m.getContent(), 260));
            }

            String systemPrompt = promptBuilder.buildGlobalAssistantSystemInstructions();
            String userPrompt = promptBuilder.buildGlobalAssistantUserPrompt(
                effectiveScopeType, pagePath, activeConstraints, conv.getSummaryText(), recentTurns, userText,
                isTripAnalysis ? dataRes.geminiContextBlock() : null
            );

            LlmCompletionResult llmResult = llmClient.generateJson(systemPrompt, userPrompt);
            ParsedGlobalTurn parsed;
            try {
                parsed = parseGlobalTurn(llmResult.rawContent());
            } catch (IllegalArgumentException firstErr) {
                log.warn("Global AI assistant JSON failed first parse ({}), attempting single repair", firstErr.getMessage());
                String repairPrompt = userPrompt + "\n\n[SỬA LỖI JSON]: Phản hồi trước bị lỗi (" + firstErr.getMessage()
                    + "). Hãy trả về ĐÚNG 1 JSON Object hợp lệ với trường \"reply\" bằng ngôn ngữ người dùng.";
                llmResult = llmClient.generateJson(systemPrompt, repairPrompt);
                parsed = parseGlobalTurn(llmResult.rawContent());
            }

            long latencyMs = System.currentTimeMillis() - startMs;
            List<String> mergedConstraints = parsed.activeConstraints().isEmpty()
                ? activeConstraints
                : parsed.activeConstraints();

            String nextTitle = (allMsgs.isEmpty() && !parsed.titleSuggestion().isBlank())
                ? parsed.titleSuggestion()
                : null;
            conv.updateMemory(
                nextTitle,
                !parsed.summaryUpdate().isBlank() ? parsed.summaryUpdate() : conv.getSummaryText(),
                toJson(mergedConstraints),
                pagePath
            );
            conversationRepo.saveAndFlush(conv);

            saveTurnMessages(
                conv, userId, requestId, userText,
                isTripAnalysis ? "ANALYSIS" : "GEMINI", parsed.reply(), parsed.suggestions(), parsed.navActions(),
                true, chatCost, llmResult.inputTokens(), llmResult.outputTokens(), latencyMs,
                isTripAnalysis ? dataRes.dataCards() : List.of(),
                List.of(),
                null
            );

            usageService.recordUsageLog(
                userId, requestId, "GLOBAL_CHAT_MESSAGE",
                props.getProvider(), props.getModel(), PromptBuilder.GLOBAL_CHAT_PROMPT_VERSION,
                llmResult.inputTokens(), llmResult.outputTokens(), latencyMs,
                "SUCCEEDED", null, chatCost
            );

            // Cache strictly under this userId for repeated identical general queries (never cache live trip analysis)
            if (!isTripAnalysis) {
                costGuard.putPrivateCache(userId, "global-chat", privateCacheKey, parsed);
            }

            List<NavActionDto> finalNavActions = !parsed.navActions().isEmpty()
                ? parsed.navActions()
                : (isTripAnalysis ? dataRes.navActions() : List.of());

            return new GlobalChatTurnResponseDto(
                conv.getId(), conv.getTitle(), conv.getScopeType(), conv.getScopeId(),
                isTripAnalysis ? "ANALYSIS" : "GEMINI",
                parsed.reply(), parsed.suggestions(), finalNavActions,
                mergedConstraints,
                true, chatCost, creditsRemaining,
                dailyUsed + 1, props.getChatDailyLimit(),
                false,
                isTripAnalysis ? dataRes.dataCards() : List.of(),
                List.of()
            );
        } catch (BusinessException ex) {
            if (creditReserved) usageService.refundCredit(userId, chatCost, chargeRef);
            usageService.recordUsageLog(
                userId, requestId, "GLOBAL_CHAT_MESSAGE",
                props.getProvider(), props.getModel(), PromptBuilder.GLOBAL_CHAT_PROMPT_VERSION,
                null, null, System.currentTimeMillis() - startMs,
                "FAILED", ex.getCode(), 0
            );
            throw ex;
        } catch (Exception ex) {
            log.warn("Global AI assistant failed for user {} conv {}: {}", userId, conv.getId(), ex.getMessage());
            if (creditReserved) usageService.refundCredit(userId, chatCost, chargeRef);
            usageService.recordUsageLog(
                userId, requestId, "GLOBAL_CHAT_MESSAGE",
                props.getProvider(), props.getModel(), PromptBuilder.GLOBAL_CHAT_PROMPT_VERSION,
                null, null, System.currentTimeMillis() - startMs,
                "FAILED", "AI_CHAT_INVALID_RESPONSE", 0
            );
            throw new BusinessException(
                HttpStatus.BAD_GATEWAY,
                "AI_CHAT_UNAVAILABLE",
                "Trợ lý AI chưa thể phản hồi lúc này. Nội dung của bạn vẫn được giữ nguyên, vui lòng thử lại."
            );
        }
    }

    // ---- Helpers ----

    private AiAssistantConversation requireConversation(Long userId, String conversationId) {
        return conversationRepo.findByIdAndUserIdAndDeletedByUserFalse(conversationId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy cuộc trò chuyện hoặc bạn không có quyền truy cập."));
    }

    private int countTotalChatDailyUsed(Long userId) {
        Instant since = costGuard.startOfCurrentQuotaDay();
        return (int) (
            messageRepo.countByUserIdAndUsedLlmTrueAndCreatedAtAfter(userId, since)
            + optionChatMessageRepo.countByUserIdAndUsedLlmTrueAndCreatedAtAfter(userId, since)
        );
    }

    private void saveTurnMessages(
        AiAssistantConversation conv,
        Long userId,
        String requestId,
        String userText,
        String sourceType,
        String reply,
        List<String> suggestions,
        List<NavActionDto> navActions,
        boolean usedLlm,
        int creditsCharged,
        Integer inputTokens,
        Integer outputTokens,
        Long latencyMs
    ) {
        saveTurnMessages(
            conv, userId, requestId, userText, sourceType, reply, suggestions, navActions,
            usedLlm, creditsCharged, inputTokens, outputTokens, latencyMs,
            List.of(), List.of(), null
        );
    }

    private void saveTurnMessages(
        AiAssistantConversation conv,
        Long userId,
        String requestId,
        String userText,
        String sourceType,
        String reply,
        List<String> suggestions,
        List<NavActionDto> navActions,
        boolean usedLlm,
        int creditsCharged,
        Integer inputTokens,
        Integer outputTokens,
        Long latencyMs,
        List<DataCardDto> dataCards,
        List<TripChoiceDto> tripChoices,
        String actionProposalId
    ) {
        if (messageRepo.findByConversationIdAndRoleAndRequestId(conv.getId(), "user", requestId).isEmpty()) {
            messageRepo.save(new AiAssistantMessage(
                UUID.randomUUID().toString(), conv.getId(), userId, "user", null,
                userText, null, null, requestId, false, 0, null, null, null
            ));
        }
        AiAssistantMessage msg = new AiAssistantMessage(
            UUID.randomUUID().toString(), conv.getId(), userId, "assistant", sourceType,
            reply,
            suggestions != null && !suggestions.isEmpty() ? toJson(suggestions) : null,
            navActions != null && !navActions.isEmpty() ? toJson(navActions) : null,
            requestId, usedLlm, creditsCharged, inputTokens, outputTokens, latencyMs
        );
        msg.attachRichMetadata(
            dataCards != null && !dataCards.isEmpty() ? toJson(dataCards) : null,
            tripChoices != null && !tripChoices.isEmpty() ? toJson(tripChoices) : null,
            actionProposalId
        );
        messageRepo.saveAndFlush(msg);
    }

    private ParsedGlobalTurn parseGlobalTurn(String raw) {
        String cleaned = extractJsonObject(raw);
        JsonNode root;
        try {
            root = objectMapper.readTree(cleaned);
        } catch (Exception ex) {
            throw new IllegalArgumentException("JSON không hợp lệ: " + ex.getMessage());
        }

        String reply = textOrEmpty(root, "reply");
        if (reply.isBlank()) throw new IllegalArgumentException("Thiếu trường reply.");

        List<String> suggestions = readJsonStringArray(root.get("suggestions"), 3);
        List<String> constraints = readJsonStringArray(root.get("activeConstraints"), 10);
        String titleSuggestion = truncate(textOrEmpty(root, "titleSuggestion"), 60);
        String summaryUpdate = truncate(textOrEmpty(root, "summaryUpdate"), 240);

        List<NavActionDto> navActions = new ArrayList<>();
        JsonNode navNode = root.get("navActions");
        if (navNode != null && navNode.isArray()) {
            for (JsonNode n : navNode) {
                String label = textOrEmpty(n, "label");
                String href = textOrEmpty(n, "href");
                // Whitelist ONLY verified non-admin internal routes
                if (!label.isBlank() && ALLOWED_NAV_HREFS.contains(href)) {
                    navActions.add(new NavActionDto(truncate(label, 48), href));
                    if (navActions.size() >= 2) break;
                }
            }
        }

        return new ParsedGlobalTurn(reply, suggestions, constraints, titleSuggestion, summaryUpdate, navActions);
    }

    private ConversationDetailDto toDetailDto(AiAssistantConversation c, List<AssistantMessageDto> msgs) {
        return new ConversationDetailDto(
            c.getId(), c.getScopeType(), c.getScopeId(), c.getTitle(),
            readStringList(c.getConstraintsJson()), msgs, c.getUpdatedAt()
        );
    }

    private AssistantMessageDto toMessageDto(AiAssistantMessage m) {
        ActionProposalDto prop = m.getActionProposalId() != null
            ? actionService.findProposalDto(m.getUserId(), m.getActionProposalId()).orElse(null)
            : null;
        return new AssistantMessageDto(
            m.getId(), m.getRole(), m.getSourceType(), m.getContent(),
            readStringList(m.getSuggestionsJson()), readNavActions(m.getNavActionsJson()),
            m.isUsedLlm(), m.getCreditsCharged(), m.getCreatedAt(),
            readDataCards(m.getDataCardsJson()),
            readTripChoices(m.getTripChoicesJson()),
            prop
        );
    }

    private List<DataCardDto> readDataCards(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            List<DataCardDto> list = objectMapper.readValue(json, new TypeReference<List<DataCardDto>>() {});
            return list != null ? list : List.of();
        } catch (Exception ex) {
            return List.of();
        }
    }

    private List<TripChoiceDto> readTripChoices(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            List<TripChoiceDto> list = objectMapper.readValue(json, new TypeReference<List<TripChoiceDto>>() {});
            return list != null ? list : List.of();
        } catch (Exception ex) {
            return List.of();
        }
    }

    private String toJson(Object value) {
        return objectMapper.writeValueAsString(value);
    }

    private List<String> readStringList(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            List<String> list = objectMapper.readValue(json, new TypeReference<List<String>>() {});
            return list != null ? list : List.of();
        } catch (Exception ex) {
            return List.of();
        }
    }

    private List<NavActionDto> readNavActions(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            List<NavActionDto> list = objectMapper.readValue(json, new TypeReference<List<NavActionDto>>() {});
            return list != null ? list : List.of();
        } catch (Exception ex) {
            return List.of();
        }
    }

    private static String normalizeScopeType(String s) {
        if (s != null && "TRIP".equalsIgnoreCase(s.strip())) return "TRIP";
        return "GENERAL";
    }

    private static String sanitizePagePath(String pagePath) {
        if (pagePath == null || pagePath.isBlank()) return "/";
        String p = pagePath.strip();
        if (p.startsWith("/admin")) return "/";
        return p.length() > 160 ? p.substring(0, 160) : p;
    }

    private static String extractJsonObject(String raw) {
        if (raw == null || raw.isBlank()) throw new IllegalArgumentException("Phản hồi rỗng từ AI.");
        String s = raw.strip();
        if (s.startsWith("```")) {
            int firstNl = s.indexOf('\n');
            if (firstNl > 0) s = s.substring(firstNl + 1);
            int endFence = s.lastIndexOf("```");
            if (endFence > 0) s = s.substring(0, endFence);
        }
        int start = s.indexOf('{');
        int end = s.lastIndexOf('}');
        if (start < 0 || end <= start) throw new IllegalArgumentException("Không tìm thấy JSON Object.");
        return s.substring(start, end + 1);
    }

    private static String textOrEmpty(JsonNode node, String field) {
        if (node == null || !node.hasNonNull(field)) return "";
        return node.get(field).asText("").strip();
    }

    private static List<String> readJsonStringArray(JsonNode node, int max) {
        if (node == null || !node.isArray()) return List.of();
        List<String> out = new ArrayList<>();
        for (JsonNode item : node) {
            String t = item.asText("").strip();
            if (!t.isBlank()) {
                out.add(t);
                if (out.size() >= max) break;
            }
        }
        return out;
    }

    private static String truncate(String s, int max) {
        if (s == null) return "";
        return s.length() <= max ? s : s.substring(0, max);
    }

    private record ParsedGlobalTurn(
        String reply,
        List<String> suggestions,
        List<String> activeConstraints,
        String titleSuggestion,
        String summaryUpdate,
        List<NavActionDto> navActions
    ) {}
}
