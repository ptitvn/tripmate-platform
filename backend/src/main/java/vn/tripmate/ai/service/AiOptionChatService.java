package vn.tripmate.ai.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import vn.tripmate.ai.config.AiProperties;
import vn.tripmate.ai.dto.*;
import vn.tripmate.ai.dto.AiOptionChatDtos.*;
import vn.tripmate.ai.entity.AiChatMessage;
import vn.tripmate.ai.entity.AiChatProposal;
import vn.tripmate.ai.entity.AiChatThread;
import vn.tripmate.ai.entity.AiOptionGeneration;
import vn.tripmate.ai.prompt.PromptBuilder;
import vn.tripmate.ai.provider.LlmClient;
import vn.tripmate.ai.provider.LlmCompletionResult;
import vn.tripmate.ai.repository.AiChatMessageRepository;
import vn.tripmate.ai.repository.AiChatProposalRepository;
import vn.tripmate.ai.repository.AiChatThreadRepository;
import vn.tripmate.ai.repository.AiOptionGenerationRepository;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.exception.ResourceNotFoundException;

import java.text.NumberFormat;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class AiOptionChatService {
    private static final Logger log = LoggerFactory.getLogger(AiOptionChatService.class);
    private static final int RECENT_TURNS_WINDOW = 6;
    private static final Set<String> VALID_RESPONSE_TYPES = Set.of("ANSWER", "CLARIFY", "PROPOSAL");

    private final AiOptionGenerationRepository generationRepo;
    private final AiChatThreadRepository threadRepo;
    private final AiChatMessageRepository messageRepo;
    private final AiChatProposalRepository proposalRepo;
    private final AiOptionPlannerService optionPlannerService;
    private final AiUsageService usageService;
    private final AiCostGuardService costGuard;
    private final PromptBuilder promptBuilder;
    private final LlmClient llmClient;
    private final AiProperties props;
    private final ObjectMapper objectMapper;

    public AiOptionChatService(
        AiOptionGenerationRepository generationRepo,
        AiChatThreadRepository threadRepo,
        AiChatMessageRepository messageRepo,
        AiChatProposalRepository proposalRepo,
        AiOptionPlannerService optionPlannerService,
        AiUsageService usageService,
        AiCostGuardService costGuard,
        PromptBuilder promptBuilder,
        LlmClient llmClient,
        AiProperties props,
        ObjectMapper objectMapper
    ) {
        this.generationRepo = generationRepo;
        this.threadRepo = threadRepo;
        this.messageRepo = messageRepo;
        this.proposalRepo = proposalRepo;
        this.optionPlannerService = optionPlannerService;
        this.usageService = usageService;
        this.costGuard = costGuard;
        this.promptBuilder = promptBuilder;
        this.llmClient = llmClient;
        this.props = props;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public ChatWorkspaceStateDto loadWorkspace(Long userId, String generationId) {
        AiOptionGeneration gen = requireGeneration(userId, generationId);
        List<AiChatThread> threads = threadRepo.findByUserIdAndGenerationIdAndDeletedByUserFalseOrderByUpdatedAtDesc(userId, generationId);

        Map<String, ChatThreadStateDto> map = new LinkedHashMap<>();
        for (AiChatThread thread : threads) {
            List<AiChatMessage> msgs = messageRepo.findByThreadIdOrderByCreatedAtAsc(thread.getId());
            List<ChatMessageItemDto> msgDtos = msgs.stream().map(this::toMessageDto).toList();
            ChatProposalDto pending = null;
            if (thread.getPendingProposalId() != null) {
                pending = proposalRepo.findByIdAndUserId(thread.getPendingProposalId(), userId)
                    .filter(p -> "PENDING".equals(p.getStatus()))
                    .map(this::toProposalDto)
                    .orElse(null);
            }
            map.put(thread.getScope(), new ChatThreadStateDto(
                thread.getId(),
                thread.getScope(),
                msgDtos,
                pending,
                thread.getLastUndoToken(),
                readStringList(thread.getConstraintsJson()),
                thread.getVersionNumber(),
                thread.getUpdatedAt()
            ));
        }

        int dailyUsed = countChatDailyUsed(userId);
        int creditsRemaining = usageService.getQuotaStatus(userId).creditsRemaining();
        return new ChatWorkspaceStateDto(
            gen.getId(),
            gen.getOptionsVersion(),
            props.isEnabled() && props.isChatEnabled(),
            props.getChatCreditCost(),
            dailyUsed,
            props.getChatDailyLimit(),
            creditsRemaining,
            map
        );
    }

    public ChatTurnResponseDto sendMessage(Long userId, String generationId, ChatMessageRequest req) {
        if (!props.isEnabled() || !props.isChatEnabled()) {
            throw new BusinessException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "AI_CHAT_DISABLED",
                "Tính năng Trợ lý Hỏi AI hiện đang tạm tắt. Bạn vẫn có thể xem và chọn 3 phương án như bình thường."
            );
        }

        AiOptionGeneration gen = requireGeneration(userId, generationId);
        if (!"SUCCEEDED".equals(gen.getStatus()) || gen.getResultJson() == null) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "AI_GENERATION_NOT_READY", "Phiên phương án AI chưa sẵn sàng để trò chuyện.");
        }

        String scope = req.scope().strip();
        String userText = req.message().strip();
        String requestId = req.requestId().strip();

        StoredResult stored = readStoredResult(gen);
        List<TravelOptionDto> customOptions = optionPlannerService.readCustomOptions(gen);
        List<TravelOptionDto> allOptions = new ArrayList<>(stored.options());
        allOptions.addAll(customOptions);

        TravelOptionDto targetOption = null;
        if (!"all".equals(scope)) {
            targetOption = allOptions.stream()
                .filter(o -> scope.equals(o.optionId()))
                .findFirst()
                .orElseThrow(() -> new BusinessException(
                    HttpStatus.BAD_REQUEST,
                    "INVALID_CHAT_SCOPE",
                    "Phạm vi trò chuyện không thuộc phiên phương án này."
                ));
        }

        AiChatThread thread = threadRepo.findByUserIdAndGenerationIdAndScope(userId, generationId, scope)
            .orElseGet(() -> threadRepo.saveAndFlush(new AiChatThread(UUID.randomUUID().toString(), userId, generationId, scope)));
        if (thread.isDeletedByUser()) {
            thread.restoreForUser();
            threadRepo.saveAndFlush(thread);
        }

        // 1. Idempotency replay check (no duplicate LLM call, no double charge)
        Optional<AiChatMessage> existingReply = messageRepo.findByThreadIdAndRoleAndRequestId(thread.getId(), "assistant", requestId);
        if (existingReply.isPresent()) {
            AiChatMessage replayMsg = existingReply.get();
            ChatProposalDto replayProp = replayMsg.getProposalId() != null
                ? proposalRepo.findByIdAndUserId(replayMsg.getProposalId(), userId).map(this::toProposalDto).orElse(null)
                : null;
            return new ChatTurnResponseDto(
                thread.getId(),
                scope,
                replayMsg.getResponseType() != null ? replayMsg.getResponseType() : "ANSWER",
                replayMsg.getContent(),
                readStringList(replayMsg.getSuggestionsJson()),
                replayProp,
                readStringList(thread.getConstraintsJson()),
                replayMsg.isUsedLlm(),
                replayMsg.getCreditsCharged(),
                usageService.getQuotaStatus(userId).creditsRemaining(),
                countChatDailyUsed(userId),
                props.getChatDailyLimit(),
                gen.getOptionsVersion(),
                true
            );
        }

        // 2. Local deterministic fast-path for pure cost comparison (0 LLM call, 0 credit)
        Optional<LocalAnswer> localAnswer = tryDeterministicCostComparison(scope, userText, stored.options(), targetOption);
        if (localAnswer.isPresent()) {
            LocalAnswer ans = localAnswer.get();
            saveUserAndAssistantMessages(thread, userId, requestId, userText, "ANSWER", ans.reply(), ans.suggestions(), null, false, 0, null, null, 0L);
            return new ChatTurnResponseDto(
                thread.getId(),
                scope,
                "ANSWER",
                ans.reply(),
                ans.suggestions(),
                null,
                readStringList(thread.getConstraintsJson()),
                false,
                0,
                usageService.getQuotaStatus(userId).creditsRemaining(),
                countChatDailyUsed(userId),
                props.getChatDailyLimit(),
                gen.getOptionsVersion(),
                false
            );
        }

        // 3. Enforce rate limit & optional credit reservation
        int dailyUsed = countChatDailyUsed(userId);
        if (dailyUsed >= props.getChatDailyLimit()) {
            throw new BusinessException(
                HttpStatus.TOO_MANY_REQUESTS,
                "AI_CHAT_DAILY_LIMIT_EXCEEDED",
                "Bạn đã đạt giới hạn " + props.getChatDailyLimit() + " lượt hỏi Trợ lý AI trong 24 giờ qua. Bạn vẫn có thể xem lại hội thoại và áp dụng bản nháp miễn phí."
            );
        }
        long globalChatToday = messageRepo.countByUsedLlmTrueAndCreatedAtAfter(Instant.now().minus(24, ChronoUnit.HOURS));
        if (globalChatToday >= props.getGlobalDailyLimit() * 3L) {
            throw new BusinessException(
                HttpStatus.TOO_MANY_REQUESTS,
                "AI_GLOBAL_LIMIT_EXCEEDED",
                "Hệ thống AI tạm đạt giới hạn lượt xử lý trong ngày. Vui lòng thử lại sau."
            );
        }

        int chatCost = props.getChatCreditCost();
        String chargeRef = "optchat:" + thread.getId() + ":" + requestId;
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

            // 4. Load real server-side context (survey, pending draft, constraints, last 6 turns)
            TravelPreferencesRequest prefs = readPreferences(gen);
            TravelOptionDto pendingDraftOption = null;
            String activePendingId = req.pendingProposalId() != null && !req.pendingProposalId().isBlank()
                ? req.pendingProposalId().strip()
                : thread.getPendingProposalId();
            if (activePendingId != null) {
                pendingDraftOption = proposalRepo.findByIdAndUserId(activePendingId, userId)
                    .filter(p -> "PENDING".equals(p.getStatus()) && thread.getId().equals(p.getThreadId()))
                    .map(p -> fromJson(p.getProposedOptionJson(), TravelOptionDto.class))
                    .orElse(null);
            }

            List<String> activeConstraints = readStringList(thread.getConstraintsJson());
            List<AiChatMessage> allMsgs = messageRepo.findByThreadIdOrderByCreatedAtAsc(thread.getId());
            List<String> recentTurns = new ArrayList<>();
            int startIdx = Math.max(0, allMsgs.size() - RECENT_TURNS_WINDOW);
            for (int i = startIdx; i < allMsgs.size(); i++) {
                AiChatMessage m = allMsgs.get(i);
                recentTurns.add(("user".equals(m.getRole()) ? "Người dùng: " : "Trợ lý: ") + truncate(m.getContent(), 350));
            }

            String systemPrompt = promptBuilder.buildOptionChatSystemInstructions();
            String userPrompt = promptBuilder.buildOptionChatUserPrompt(
                gen.getDestination(),
                gen.getDurationDays(),
                gen.getTravelerCount(),
                gen.getRequestedBudgetVnd(),
                prefs,
                scope,
                allOptions,
                targetOption,
                pendingDraftOption,
                activeConstraints,
                thread.getSummaryText(),
                recentTurns,
                userText
            );

            LlmCompletionResult llmResult = llmClient.generateJson(systemPrompt, userPrompt);
            ParsedChatTurn parsed;
            try {
                parsed = parseAndValidateTurn(llmResult.rawContent(), scope, gen.getDurationDays(), gen.getTravelerCount(), targetOption, pendingDraftOption);
            } catch (IllegalArgumentException firstErr) {
                log.warn("AI option chat JSON validation failed on first attempt ({}), requesting single repair", firstErr.getMessage());
                String repairPrompt = userPrompt + "\n\n[SỬA LỖI JSON]: Phản hồi trước bị lỗi: " + firstErr.getMessage()
                    + ". Hãy trả về ĐÚNG 1 JSON Object thuần hợp lệ theo <output_schema>, responseType là ANSWER, CLARIFY hoặc PROPOSAL.";
                llmResult = llmClient.generateJson(systemPrompt, repairPrompt);
                parsed = parseAndValidateTurn(llmResult.rawContent(), scope, gen.getDurationDays(), gen.getTravelerCount(), targetOption, pendingDraftOption);
            }

            long latencyMs = System.currentTimeMillis() - startMs;

            // Merge constraints safely
            List<String> mergedConstraints = parsed.activeConstraints().isEmpty()
                ? activeConstraints
                : parsed.activeConstraints();

            ChatProposalDto savedProposalDto = null;
            String savedProposalId = thread.getPendingProposalId();

            if ("PROPOSAL".equals(parsed.responseType()) && parsed.proposal() != null) {
                // Supersede old pending proposals on this thread
                for (AiChatProposal oldProp : proposalRepo.findByThreadIdAndStatus(thread.getId(), "PENDING")) {
                    oldProp.markSuperseded();
                    proposalRepo.save(oldProp);
                }

                ParsedProposal pp = parsed.proposal();
                Long beforeTotal = targetOption != null ? targetOption.estimatedTotalCost() : null;
                long afterTotal = pp.proposedOption().estimatedTotalCost();
                Long delta = beforeTotal != null ? (afterTotal - beforeTotal) : null;

                String propId = UUID.randomUUID().toString();
                AiChatProposal propEntity = new AiChatProposal(
                    propId,
                    thread.getId(),
                    userId,
                    generationId,
                    scope,
                    "all".equals(scope) ? null : scope,
                    gen.getOptionsVersion(),
                    pp.title(),
                    pp.summary(),
                    pp.reasoning(),
                    toJson(pp.changes()),
                    toJson(pp.preserved()),
                    toJson(pp.warnings()),
                    toJson(mergedConstraints),
                    beforeTotal,
                    afterTotal,
                    delta,
                    toJson(pp.proposedOption())
                );
                proposalRepo.saveAndFlush(propEntity);
                savedProposalId = propId;
                savedProposalDto = toProposalDto(propEntity);
            }

            thread.updateConversationState(
                parsed.summaryUpdate() != null && !parsed.summaryUpdate().isBlank() ? parsed.summaryUpdate() : thread.getSummaryText(),
                toJson(mergedConstraints),
                savedProposalId
            );
            threadRepo.saveAndFlush(thread);

            saveUserAndAssistantMessages(
                thread, userId, requestId, userText,
                parsed.responseType(), parsed.reply(), parsed.suggestions(),
                savedProposalDto != null ? savedProposalDto.proposalId() : null,
                true, chatCost, llmResult.inputTokens(), llmResult.outputTokens(), latencyMs
            );

            usageService.recordUsageLog(
                userId, requestId, "OPTION_CHAT_MESSAGE",
                props.getProvider(), props.getModel(), PromptBuilder.OPTION_CHAT_PROMPT_VERSION,
                llmResult.inputTokens(), llmResult.outputTokens(), latencyMs,
                "SUCCEEDED", null, chatCost
            );

            return new ChatTurnResponseDto(
                thread.getId(),
                scope,
                parsed.responseType(),
                parsed.reply(),
                parsed.suggestions(),
                savedProposalDto,
                mergedConstraints,
                true,
                chatCost,
                creditsRemaining,
                dailyUsed + 1,
                props.getChatDailyLimit(),
                gen.getOptionsVersion(),
                false
            );
        } catch (BusinessException ex) {
            if (creditReserved) usageService.refundCredit(userId, chatCost, chargeRef);
            usageService.recordUsageLog(
                userId, requestId, "OPTION_CHAT_MESSAGE",
                props.getProvider(), props.getModel(), PromptBuilder.OPTION_CHAT_PROMPT_VERSION,
                null, null, System.currentTimeMillis() - startMs,
                "FAILED", ex.getCode(), 0
            );
            throw ex;
        } catch (Exception ex) {
            log.warn("AI option chat failed for user {} gen {} scope {}: {}", userId, generationId, scope, ex.getMessage());
            if (creditReserved) usageService.refundCredit(userId, chatCost, chargeRef);
            usageService.recordUsageLog(
                userId, requestId, "OPTION_CHAT_MESSAGE",
                props.getProvider(), props.getModel(), PromptBuilder.OPTION_CHAT_PROMPT_VERSION,
                null, null, System.currentTimeMillis() - startMs,
                "FAILED", "AI_CHAT_INVALID_RESPONSE", 0
            );
            throw new BusinessException(
                HttpStatus.BAD_GATEWAY,
                "AI_CHAT_UNAVAILABLE",
                "Trợ lý AI chưa thể phản hồi hợp lệ lúc này. Dữ liệu phương án của bạn vẫn được giữ nguyên, bạn có thể thử gửi lại."
            );
        }
    }

    @Transactional
    public ApplyProposalResponseDto applyProposal(
        Long userId,
        String generationId,
        String proposalId,
        ApplyProposalRequest req
    ) {
        AiOptionGeneration gen = requireGeneration(userId, generationId);
        AiChatProposal proposal = proposalRepo.findByIdAndUserId(proposalId, userId)
            .filter(p -> generationId.equals(p.getGenerationId()))
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bản xem trước hoặc bạn không có quyền áp dụng."));

        String idemKey = req.idempotencyKey().strip();
        // Idempotent replay check
        if ("APPLIED".equals(proposal.getStatus()) && idemKey.equals(proposal.getApplyIdempotencyKey())) {
            AiChatThread thread = threadRepo.findById(proposal.getThreadId()).orElse(null);
            return new ApplyProposalResponseDto(
                optionPlannerService.toResponse(gen, usageService.getQuotaStatus(userId).creditsRemaining()),
                proposal.getTargetOptionId(),
                proposal.getScope(),
                thread != null ? thread.getLastUndoToken() : null,
                gen.getOptionsVersion(),
                true
            );
        }

        if (!"PENDING".equals(proposal.getStatus())) {
            throw new BusinessException(HttpStatus.CONFLICT, "PROPOSAL_NOT_PENDING", "Bản nháp này đã được xử lý hoặc bị thay thế bởi bản nháp mới hơn.");
        }

        // Optimistic concurrency check (prevents stale tab overwrites)
        if ((req.expectedOptionsVersion() != null && req.expectedOptionsVersion() != gen.getOptionsVersion())
            || proposal.getBaseOptionsVersion() != gen.getOptionsVersion()) {
            throw new BusinessException(
                HttpStatus.CONFLICT,
                "VERSION_CONFLICT",
                "Phương án đã thay đổi ở phiên khác. Vui lòng tải lại dữ liệu trước khi áp dụng."
            );
        }

        AiChatThread thread = threadRepo.findById(proposal.getThreadId())
            .filter(t -> userId.equals(t.getUserId()))
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hội thoại tương ứng."));

        // Save exact pre-apply snapshot for 1-click Undo
        String snapshotJson = toJson(new UndoSnapshot(
            gen.getResultJson(),
            gen.getCustomOptionsJson(),
            gen.getOptionConstraintsJson(),
            gen.getSelectedOptionId()
        ));

        StoredResult stored = readStoredResult(gen);
        List<TravelOptionDto> customOptions = new ArrayList<>(optionPlannerService.readCustomOptions(gen));
        Map<String, List<String>> constraintsMap = new LinkedHashMap<>(optionPlannerService.readOptionConstraints(gen));
        TravelOptionDto proposed = fromJson(proposal.getProposedOptionJson(), TravelOptionDto.class);
        List<String> proposalConstraints = readStringList(proposal.getConstraintsJson());

        String appliedOptionId;
        String nextResultJson = gen.getResultJson();

        if ("all".equals(proposal.getScope())) {
            // Save as a new custom option — keep all 3 original options intact!
            int nextIndex = customOptions.size() + 1;
            String newId = "custom-" + nextIndex;
            Set<String> existingIds = new HashSet<>();
            for (TravelOptionDto o : stored.options()) existingIds.add(o.optionId());
            for (TravelOptionDto o : customOptions) existingIds.add(o.optionId());
            while (existingIds.contains(newId)) {
                nextIndex++;
                newId = "custom-" + nextIndex;
            }
            TravelOptionDto customOpt = withOptionId(proposed, newId);
            customOptions.add(customOpt);
            appliedOptionId = newId;
            if (!proposalConstraints.isEmpty()) {
                constraintsMap.put(appliedOptionId, proposalConstraints);
            }
        } else {
            // Edit ONLY the targeted option — keep the other 2 options untouched!
            appliedOptionId = proposal.getScope();
            boolean updatedInMain = false;
            List<TravelOptionDto> nextMain = new ArrayList<>();
            for (TravelOptionDto o : stored.options()) {
                if (appliedOptionId.equals(o.optionId())) {
                    nextMain.add(withOptionId(proposed, appliedOptionId));
                    updatedInMain = true;
                } else {
                    nextMain.add(o);
                }
            }
            if (updatedInMain) {
                nextResultJson = toJson(new StoredResult(
                    stored.destination(),
                    stored.budgetExceeded(),
                    stored.budgetWarning(),
                    nextMain
                ));
            } else {
                boolean updatedInCustom = false;
                for (int i = 0; i < customOptions.size(); i++) {
                    if (appliedOptionId.equals(customOptions.get(i).optionId())) {
                        customOptions.set(i, withOptionId(proposed, appliedOptionId));
                        updatedInCustom = true;
                        break;
                    }
                }
                if (!updatedInCustom) {
                    throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_OPTION_ID", "Không tìm thấy phương án mục tiêu để cập nhật.");
                }
            }
            if (!proposalConstraints.isEmpty()) {
                constraintsMap.put(appliedOptionId, proposalConstraints);
            }
        }

        gen.updateOptionsState(
            nextResultJson,
            customOptions.isEmpty() ? null : toJson(customOptions),
            constraintsMap.isEmpty() ? null : toJson(constraintsMap)
        );
        generationRepo.saveAndFlush(gen);

        String undoToken = UUID.randomUUID().toString();
        proposal.markApplied(idemKey, appliedOptionId);
        proposalRepo.saveAndFlush(proposal);
        thread.markProposalApplied(snapshotJson, undoToken);
        threadRepo.saveAndFlush(thread);

        // Append confirmation message to thread history
        String confirmText = "all".equals(proposal.getScope())
            ? "Đã lưu bản riêng \"" + proposed.title() + "\". Cả 3 phương án ban đầu vẫn được giữ nguyên."
            : "Đã áp dụng thay đổi cho phương án " + appliedOptionId + ". Các phương án còn lại vẫn giữ nguyên.";
        messageRepo.save(new AiChatMessage(
            UUID.randomUUID().toString(), thread.getId(), userId, "assistant", "SYSTEM",
            confirmText, null, proposal.getId(), "apply-" + idemKey, false, 0, null, null, 0L
        ));

        return new ApplyProposalResponseDto(
            optionPlannerService.toResponse(gen, usageService.getQuotaStatus(userId).creditsRemaining()),
            appliedOptionId,
            proposal.getScope(),
            undoToken,
            gen.getOptionsVersion(),
            false
        );
    }

    @Transactional
    public void discardProposal(Long userId, String generationId, String proposalId) {
        requireGeneration(userId, generationId);
        AiChatProposal proposal = proposalRepo.findByIdAndUserId(proposalId, userId)
            .filter(p -> generationId.equals(p.getGenerationId()))
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy bản nháp cần bỏ."));

        if ("PENDING".equals(proposal.getStatus())) {
            proposal.markDiscarded();
            proposalRepo.saveAndFlush(proposal);
        }
        threadRepo.findById(proposal.getThreadId())
            .filter(t -> userId.equals(t.getUserId()))
            .ifPresent(thread -> {
                if (proposalId.equals(thread.getPendingProposalId())) {
                    thread.clearPendingProposal();
                    threadRepo.saveAndFlush(thread);
                }
            });
    }

    @Transactional
    public UndoChatResponseDto undoLastApply(Long userId, String generationId, UndoChatRequest req) {
        AiOptionGeneration gen = requireGeneration(userId, generationId);
        String scope = req.scope().strip();
        AiChatThread thread = threadRepo.findByUserIdAndGenerationIdAndScope(userId, generationId, scope)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hội thoại để hoàn tác."));

        if (req.expectedOptionsVersion() != null && req.expectedOptionsVersion() != gen.getOptionsVersion()) {
            throw new BusinessException(HttpStatus.CONFLICT, "VERSION_CONFLICT", "Phương án đã thay đổi ở phiên khác. Vui lòng tải lại dữ liệu.");
        }

        if (thread.getLastUndoToken() == null || !thread.getLastUndoToken().equals(req.undoToken().strip())
            || thread.getLastAppliedSnapshotJson() == null) {
            throw new BusinessException(HttpStatus.CONFLICT, "UNDO_UNAVAILABLE", "Không còn thao tác hợp lệ để hoàn tác.");
        }

        UndoSnapshot snap = fromJson(thread.getLastAppliedSnapshotJson(), UndoSnapshot.class);
        if (snap == null) {
            throw new BusinessException(HttpStatus.CONFLICT, "UNDO_UNAVAILABLE", "Dữ liệu hoàn tác không khả dụng.");
        }

        gen.updateOptionsState(snap.resultJson(), snap.customOptionsJson(), snap.optionConstraintsJson());
        if (snap.selectedOptionId() != null) {
            gen.selectOption(snap.selectedOptionId());
        }
        generationRepo.saveAndFlush(gen);

        thread.markUndone();
        threadRepo.saveAndFlush(thread);

        String undoReqKey = req.idempotencyKey() != null && !req.idempotencyKey().isBlank()
            ? "undo-" + req.idempotencyKey().strip()
            : "undo-" + UUID.randomUUID();
        messageRepo.save(new AiChatMessage(
            UUID.randomUUID().toString(), thread.getId(), userId, "assistant", "SYSTEM",
            "Đã hoàn tác thay đổi vừa áp dụng. Phương án đã quay về phiên bản trước đó.",
            null, null, undoReqKey, false, 0, null, null, 0L
        ));

        return new UndoChatResponseDto(
            optionPlannerService.toResponse(gen, usageService.getQuotaStatus(userId).creditsRemaining()),
            scope,
            gen.getOptionsVersion()
        );
    }

    @Transactional
    public void clearChatHistory(Long userId, String generationId) {
        requireGeneration(userId, generationId);
        List<AiChatThread> threads = threadRepo.findByUserIdAndGenerationId(userId, generationId);
        for (AiChatThread t : threads) {
            t.markDeletedByUser();
            threadRepo.save(t);
        }
    }

    // ---- Helpers ----

    private AiOptionGeneration requireGeneration(Long userId, String generationId) {
        return generationRepo.findByIdAndUserId(generationId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiên phương án AI hoặc bạn không có quyền truy cập."));
    }

    private int countChatDailyUsed(Long userId) {
        return (int) messageRepo.countByUserIdAndUsedLlmTrueAndCreatedAtAfter(userId, costGuard.startOfCurrentQuotaDay());
    }

    private void saveUserAndAssistantMessages(
        AiChatThread thread,
        Long userId,
        String requestId,
        String userText,
        String responseType,
        String assistantReply,
        List<String> suggestions,
        String proposalId,
        boolean usedLlm,
        int creditsCharged,
        Integer inputTokens,
        Integer outputTokens,
        Long latencyMs
    ) {
        if (messageRepo.findByThreadIdAndRoleAndRequestId(thread.getId(), "user", requestId).isEmpty()) {
            messageRepo.save(new AiChatMessage(
                UUID.randomUUID().toString(), thread.getId(), userId, "user", null,
                userText, null, null, requestId, false, 0, null, null, null
            ));
        }
        messageRepo.saveAndFlush(new AiChatMessage(
            UUID.randomUUID().toString(), thread.getId(), userId, "assistant", responseType,
            assistantReply, suggestions != null && !suggestions.isEmpty() ? toJson(suggestions) : null,
            proposalId, requestId, usedLlm, creditsCharged, inputTokens, outputTokens, latencyMs
        ));
    }

    /**
     * Trả lời tức thì từ dữ liệu đã có (0 LLM call, 0 Credit) cho các câu hỏi thuần so sánh tổng chi phí.
     */
    private Optional<LocalAnswer> tryDeterministicCostComparison(
        String scope,
        String userText,
        List<TravelOptionDto> mainOptions,
        TravelOptionDto targetOption
    ) {
        if (mainOptions == null || mainOptions.size() < 2) return Optional.empty();
        String lower = userText.toLowerCase(Locale.ROOT);
        boolean hasEditIntent = lower.contains("giảm") || lower.contains("tăng") || lower.contains("đổi")
            || lower.contains("sửa") || lower.contains("thay") || lower.contains("bỏ")
            || lower.contains("ghép") || lower.contains("kết hợp") || lower.contains("tạo")
            || lower.contains("gợi ý khác") || lower.contains("dưới") || lower.contains("sau ");
        if (hasEditIntent) return Optional.empty();

        boolean asksPureCostCompare = (lower.contains("rẻ nhất") || lower.contains("tiết kiệm nhất")
            || lower.contains("đắt nhất") || lower.contains("so sánh tổng chi phí")
            || lower.contains("so sánh dự toán") || lower.contains("so sánh ngân sách"));
        if (!asksPureCostCompare) return Optional.empty();

        List<TravelOptionDto> sorted = new ArrayList<>(mainOptions);
        sorted.sort(Comparator.comparingLong(TravelOptionDto::estimatedTotalCost));
        TravelOptionDto cheapest = sorted.getFirst();
        TravelOptionDto priciest = sorted.getLast();
        long diff = priciest.estimatedTotalCost() - cheapest.estimatedTotalCost();

        StringBuilder sb = new StringBuilder();
        sb.append("So sánh nhanh tổng dự toán tham khảo của 3 phương án:\n");
        for (int i = 0; i < mainOptions.size(); i++) {
            TravelOptionDto o = mainOptions.get(i);
            sb.append("• Phương án ").append(i + 1).append(" (").append(o.title()).append("): ")
              .append(formatVnd(o.estimatedTotalCost())).append(" (~").append(formatVnd(o.estimatedCostPerPerson())).append("/người)\n");
        }
        sb.append("\nTiết kiệm nhất là \"").append(cheapest.title()).append("\" (").append(formatVnd(cheapest.estimatedTotalCost())).append(")");
        if (diff > 0) {
            sb.append(", thấp hơn \"").append(priciest.title()).append("\" khoảng ").append(formatVnd(diff)).append(".");
        } else {
            sb.append(".");
        }
        if (targetOption != null && !targetOption.optionId().equals(cheapest.optionId())) {
            sb.append(" Bạn có muốn mình tối ưu chi phí cho \"").append(targetOption.title()).append("\" không?");
        }

        List<String> suggestions = List.of(
            "Phương án nào ít phải di chuyển nhất?",
            "Giảm ngân sách phương án này giúp mình",
            "Ghép điểm hay của phương án 1 và 3"
        );
        return Optional.of(new LocalAnswer(sb.toString(), suggestions));
    }

    private ParsedChatTurn parseAndValidateTurn(
        String rawJson,
        String scope,
        int durationDays,
        int travelerCount,
        TravelOptionDto targetOption,
        TravelOptionDto pendingDraftOption
    ) {
        String cleaned = extractJsonObject(rawJson);
        JsonNode root;
        try {
            root = objectMapper.readTree(cleaned);
        } catch (Exception ex) {
            throw new IllegalArgumentException("JSON không hợp lệ: " + ex.getMessage());
        }

        String responseType = textOrEmpty(root, "responseType").toUpperCase(Locale.ROOT);
        if (!VALID_RESPONSE_TYPES.contains(responseType)) {
            responseType = root.hasNonNull("proposal") && root.get("proposal").isObject() ? "PROPOSAL" : "ANSWER";
        }

        String reply = textOrEmpty(root, "reply");
        if (reply.isBlank()) {
            throw new IllegalArgumentException("Thiếu trường reply.");
        }

        List<String> suggestions = readJsonStringArray(root.get("suggestions"), 4);
        List<String> constraints = readJsonStringArray(root.get("activeConstraints"), 10);
        String summaryUpdate = textOrEmpty(root, "summaryUpdate");

        ParsedProposal parsedProposal = null;
        if ("PROPOSAL".equals(responseType)) {
            JsonNode pNode = root.get("proposal");
            if (pNode == null || !pNode.isObject()) {
                throw new IllegalArgumentException("responseType là PROPOSAL nhưng thiếu đối tượng proposal.");
            }
            JsonNode optNode = pNode.get("proposedOption");
            if (optNode == null || !optNode.isObject()) {
                throw new IllegalArgumentException("Thiếu proposedOption trong proposal.");
            }

            TravelOptionDto baseOpt = pendingDraftOption != null ? pendingDraftOption : targetOption;
            TravelOptionDto validatedOpt = parseAndRecalculateOption(optNode, scope, durationDays, travelerCount, baseOpt);

            List<ChatChangeItemDto> changes = new ArrayList<>();
            JsonNode changesNode = pNode.get("changes");
            if (changesNode != null && changesNode.isArray()) {
                for (JsonNode c : changesNode) {
                    String label = textOrEmpty(c, "label");
                    String after = textOrEmpty(c, "after");
                    String before = c.hasNonNull("before") ? c.get("before").asText("").strip() : null;
                    if (before != null && before.isBlank()) before = null;
                    if (!label.isBlank() && !after.isBlank()) {
                        changes.add(new ChatChangeItemDto(label, before, after));
                    }
                }
            }
            if (changes.isEmpty()) {
                changes.add(new ChatChangeItemDto(
                    "Đề xuất điều chỉnh",
                    baseOpt != null ? baseOpt.title() : null,
                    validatedOpt.title()
                ));
            }

            String propTitle = textOrEmpty(pNode, "title");
            if (propTitle.isBlank()) propTitle = validatedOpt.title();
            String propSummary = textOrEmpty(pNode, "summary");
            String propReasoning = textOrEmpty(pNode, "reasoning");
            List<String> preserved = readJsonStringArray(pNode.get("preserved"), 6);
            List<String> warnings = readJsonStringArray(pNode.get("warnings"), 6);

            parsedProposal = new ParsedProposal(
                truncate(propTitle, 200),
                propSummary,
                propReasoning,
                changes,
                preserved,
                warnings,
                validatedOpt
            );
        }

        return new ParsedChatTurn(responseType, reply, suggestions, constraints, truncate(summaryUpdate, 300), parsedProposal);
    }

    private TravelOptionDto parseAndRecalculateOption(
        JsonNode node,
        String scope,
        int durationDays,
        int travelerCount,
        TravelOptionDto fallback
    ) {
        String optionId = "all".equals(scope) ? "custom-new" : scope;
        String title = nonBlankOr(textOrEmpty(node, "title"), fallback != null ? fallback.title() : "Phương án tùy chỉnh");
        String description = nonBlankOr(textOrEmpty(node, "description"), fallback != null ? fallback.description() : "");
        String travelStyle = nonBlankOr(textOrEmpty(node, "travelStyle"), fallback != null ? fallback.travelStyle() : "Cá nhân hóa");
        String pace = nonBlankOr(textOrEmpty(node, "pace"), fallback != null ? fallback.pace() : "Cân bằng");
        String restLevel = nonBlankOr(textOrEmpty(node, "restLevel"), fallback != null ? fallback.restLevel() : "Nghỉ ngơi hợp lý");

        JsonNode bNode = node.get("budgetBreakdown");
        BudgetBreakdownDto breakdown;
        if (bNode != null && bNode.isObject()) {
            breakdown = new BudgetBreakdownDto(
                nonNegLong(bNode, "accommodation"),
                nonNegLong(bNode, "transportation"),
                nonNegLong(bNode, "food"),
                nonNegLong(bNode, "attractions"),
                nonNegLong(bNode, "entertainment"),
                nonNegLong(bNode, "shopping"),
                nonNegLong(bNode, "other"),
                nonNegLong(bNode, "reserve")
            );
        } else if (fallback != null && fallback.budgetBreakdown() != null) {
            breakdown = fallback.budgetBreakdown();
        } else {
            throw new IllegalArgumentException("Thiếu budgetBreakdown hợp lệ.");
        }

        // Backend authoritative recalculation (never trust LLM sum)
        long totalCost = breakdown.total();
        if (totalCost <= 0 && fallback != null && fallback.budgetBreakdown() != null) {
            breakdown = fallback.budgetBreakdown();
            totalCost = breakdown.total();
        }
        long perPerson = Math.round((double) totalCost / Math.max(1, travelerCount));

        List<String> highlights = readJsonStringArray(node.get("highlights"), 8);
        if (highlights.isEmpty() && fallback != null) highlights = fallback.highlights();
        List<String> suggestedActivities = readJsonStringArray(node.get("suggestedActivities"), 10);
        if (suggestedActivities.isEmpty() && fallback != null) suggestedActivities = fallback.suggestedActivities();
        List<String> dailyOverview = readJsonStringArray(node.get("dailyOverview"), Math.max(durationDays, 14));
        if (dailyOverview.isEmpty() && fallback != null) dailyOverview = fallback.dailyOverview();
        List<String> advantages = readJsonStringArray(node.get("advantages"), 6);
        if (advantages.isEmpty() && fallback != null) advantages = fallback.advantages();
        List<String> tradeOffs = readJsonStringArray(node.get("tradeOffs"), 6);
        if (tradeOffs.isEmpty() && fallback != null) tradeOffs = fallback.tradeOffs();
        List<String> matchingReasons = readJsonStringArray(node.get("matchingReasons"), 6);
        if (matchingReasons.isEmpty() && fallback != null) matchingReasons = fallback.matchingReasons();
        List<String> warnings = readJsonStringArray(node.get("warnings"), 6);
        if (warnings.isEmpty()) {
            warnings = List.of("Chi phí là ước tính tham khảo, vui lòng kiểm tra giá và giờ mở cửa thực tế trước khi đặt.");
        }

        return new TravelOptionDto(
            optionId, title, description, travelStyle, pace, restLevel,
            highlights, totalCost, perPerson, breakdown,
            suggestedActivities, dailyOverview, advantages, tradeOffs, matchingReasons, warnings
        );
    }

    private TravelOptionDto withOptionId(TravelOptionDto o, String newId) {
        return new TravelOptionDto(
            newId, o.title(), o.description(), o.travelStyle(), o.pace(), o.restLevel(),
            o.highlights(), o.estimatedTotalCost(), o.estimatedCostPerPerson(), o.budgetBreakdown(),
            o.suggestedActivities(), o.dailyOverview(), o.advantages(), o.tradeOffs(), o.matchingReasons(), o.warnings()
        );
    }

    private ChatMessageItemDto toMessageDto(AiChatMessage m) {
        return new ChatMessageItemDto(
            m.getId(), m.getRole(), m.getResponseType(), m.getContent(),
            readStringList(m.getSuggestionsJson()), m.getProposalId(),
            m.isUsedLlm(), m.getCreditsCharged(), m.getCreatedAt()
        );
    }

    private ChatProposalDto toProposalDto(AiChatProposal p) {
        return new ChatProposalDto(
            p.getId(), p.getScope(), p.getTargetOptionId(), p.getBaseOptionsVersion(),
            p.getTitle(), p.getSummary(), p.getReasoning(),
            readChangesList(p.getChangesJson()),
            readStringList(p.getPreservedJson()),
            readStringList(p.getWarningsJson()),
            readStringList(p.getConstraintsJson()),
            p.getBeforeTotalVnd(), p.getAfterTotalVnd(), p.getDeltaVnd(),
            fromJson(p.getProposedOptionJson(), TravelOptionDto.class),
            p.getStatus(), p.getCreatedAt()
        );
    }

    private StoredResult readStoredResult(AiOptionGeneration gen) {
        StoredResult sr = fromJson(gen.getResultJson(), StoredResult.class);
        if (sr == null || sr.options() == null) {
            throw new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, "INVALID_STORED_OPTIONS", "Không thể đọc danh sách phương án đã lưu.");
        }
        return sr;
    }

    private TravelPreferencesRequest readPreferences(AiOptionGeneration gen) {
        try {
            return fromJson(gen.getPreferencesJson(), TravelPreferencesRequest.class);
        } catch (Exception ex) {
            return null;
        }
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

    private List<ChatChangeItemDto> readChangesList(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            List<ChatChangeItemDto> list = objectMapper.readValue(json, new TypeReference<List<ChatChangeItemDto>>() {});
            return list != null ? list : List.of();
        } catch (Exception ex) {
            return List.of();
        }
    }

    private String toJson(Object value) {
        return objectMapper.writeValueAsString(value);
    }

    private <T> T fromJson(String json, Class<T> type) {
        if (json == null || json.isBlank()) return null;
        return objectMapper.readValue(json, type);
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
        if (start < 0 || end <= start) throw new IllegalArgumentException("Không tìm thấy JSON Object trong phản hồi AI.");
        return s.substring(start, end + 1);
    }

    private static String textOrEmpty(JsonNode node, String field) {
        if (node == null || !node.hasNonNull(field)) return "";
        return node.get(field).asText("").strip();
    }

    private static long nonNegLong(JsonNode node, String field) {
        if (node == null || !node.hasNonNull(field)) return 0L;
        long val = node.get(field).asLong(0L);
        return Math.max(0L, val);
    }

    private static List<String> readJsonStringArray(JsonNode node, int maxItems) {
        if (node == null || !node.isArray()) return List.of();
        List<String> out = new ArrayList<>();
        for (JsonNode item : node) {
            String t = item.asText("").strip();
            if (!t.isBlank()) {
                out.add(t);
                if (out.size() >= maxItems) break;
            }
        }
        return out;
    }

    private static String nonBlankOr(String v, String fallback) {
        return (v != null && !v.isBlank()) ? v : (fallback != null ? fallback : "");
    }

    private static String truncate(String s, int max) {
        if (s == null) return "";
        return s.length() <= max ? s : s.substring(0, max);
    }

    private static String formatVnd(long amount) {
        NumberFormat nf = NumberFormat.getIntegerInstance(Locale.forLanguageTag("vi-VN"));
        return nf.format(amount) + " ₫";
    }

    private record StoredResult(
        String destination,
        boolean budgetExceeded,
        String budgetWarning,
        List<TravelOptionDto> options
    ) {}

    private record UndoSnapshot(
        String resultJson,
        String customOptionsJson,
        String optionConstraintsJson,
        String selectedOptionId
    ) {}

    private record LocalAnswer(String reply, List<String> suggestions) {}

    private record ParsedProposal(
        String title,
        String summary,
        String reasoning,
        List<ChatChangeItemDto> changes,
        List<String> preserved,
        List<String> warnings,
        TravelOptionDto proposedOption
    ) {}

    private record ParsedChatTurn(
        String responseType,
        String reply,
        List<String> suggestions,
        List<String> activeConstraints,
        String summaryUpdate,
        ParsedProposal proposal
    ) {}
}
