package vn.tripmate.ai.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;
import vn.tripmate.ai.config.AiProperties;
import vn.tripmate.ai.dto.*;
import vn.tripmate.ai.dto.Phase03CustomizationDtos.*;
import vn.tripmate.ai.entity.*;
import vn.tripmate.ai.prompt.PromptBuilder;
import vn.tripmate.ai.provider.LlmClient;
import vn.tripmate.ai.provider.LlmCompletionResult;
import vn.tripmate.ai.repository.*;
import vn.tripmate.ai.validation.ItineraryValidationService;
import vn.tripmate.exception.BusinessException;

import java.util.*;

@Service
public class AiItineraryCustomizationService {
    private static final Logger log = LoggerFactory.getLogger(AiItineraryCustomizationService.class);
    private static final int MAX_VERSIONS_PER_ITINERARY = 25;

    private final AiItineraryRepository itineraryRepo;
    private final AiOptionGenerationRepository generationRepo;
    private final AiItineraryVersionRepository versionRepo;
    private final AiItineraryProposalRepository proposalRepo;
    private final AiUsageService usageService;
    private final PromptBuilder promptBuilder;
    private final LlmClient llmClient;
    private final ItineraryValidationService validator;
    private final AiProperties props;
    private final ObjectMapper objectMapper;

    public AiItineraryCustomizationService(
        AiItineraryRepository itineraryRepo,
        AiOptionGenerationRepository generationRepo,
        AiItineraryVersionRepository versionRepo,
        AiItineraryProposalRepository proposalRepo,
        AiUsageService usageService,
        PromptBuilder promptBuilder,
        LlmClient llmClient,
        ItineraryValidationService validator,
        AiProperties props,
        ObjectMapper objectMapper
    ) {
        this.itineraryRepo = itineraryRepo;
        this.generationRepo = generationRepo;
        this.versionRepo = versionRepo;
        this.proposalRepo = proposalRepo;
        this.usageService = usageService;
        this.promptBuilder = promptBuilder;
        this.llmClient = llmClient;
        this.validator = validator;
        this.props = props;
        this.objectMapper = objectMapper;
    }

    // ==================== AI-T022: MANUAL CUSTOMIZATION (0 Credit) ====================

    @Transactional
    public AiItineraryResponse addActivity(Long userId, String itineraryId, ActivityUpsertRequest req) {
        AiItinerary entity = requireOwnedItinerary(userId, itineraryId);
        checkExpectedVersion(entity, req.expectedVersion());
        ItineraryValidationService.ValidatedItinerary current = readPayload(entity);
        TravelPreferencesRequest prefs = loadPreferences(entity);

        int targetDay = req.dayNumber() != null ? req.dayNumber() : 1;
        validateDayRange(targetDay, current.days().size());

        AiItineraryActivityDto newAct = new AiItineraryActivityDto(
            "d" + targetDay + "-m" + UUID.randomUUID().toString().substring(0, 6),
            req.title().strip(),
            req.category() != null && !req.category().isBlank() ? req.category().strip() : "Tham quan",
            req.description() != null ? req.description().strip() : "",
            req.placeName().strip(),
            req.address() != null ? req.address().strip() : "",
            null,
            null,
            req.startTime() != null ? req.startTime().strip() : "09:00",
            req.endTime() != null ? req.endTime().strip() : "10:30",
            req.durationMinutes() != null ? req.durationMinutes() : 90,
            req.estimatedCost() != null ? req.estimatedCost() : 0L,
            req.costBasis() != null && !req.costBasis().isBlank() ? req.costBasis().strip() : "PER_GROUP",
            req.transportationSuggestion() != null ? req.transportationSuggestion().strip() : "",
            req.travelTimeMinutes(),
            "Hoạt động do người dùng tự thêm",
            req.preparationNotes() != null ? req.preparationNotes().strip() : "",
            "NEEDS_CHECK",
            List.of(),
            Boolean.TRUE.equals(req.locked())
        );

        List<AiItineraryDayDto> updatedDays = new ArrayList<>();
        for (AiItineraryDayDto d : current.days()) {
            List<AiItineraryActivityDto> acts = new ArrayList<>(d.activities());
            if (d.dayNumber() == targetDay) {
                acts.add(newAct);
            }
            updatedDays.add(withActivities(d, acts));
        }

        return commitChange(entity, current, updatedDays, prefs, "MANUAL_EDIT", "Thêm hoạt động: " + newAct.title(), false);
    }

    @Transactional
    public AiItineraryResponse updateActivity(Long userId, String itineraryId, String activityId, ActivityUpsertRequest req) {
        AiItinerary entity = requireOwnedItinerary(userId, itineraryId);
        checkExpectedVersion(entity, req.expectedVersion());
        ItineraryValidationService.ValidatedItinerary current = readPayload(entity);
        TravelPreferencesRequest prefs = loadPreferences(entity);

        LocatedActivity located = findActivityOrThrow(current.days(), activityId);
        int targetDay = req.dayNumber() != null ? req.dayNumber() : located.dayNumber();
        validateDayRange(targetDay, current.days().size());

        AiItineraryActivityDto old = located.activity();
        AiItineraryActivityDto updated = new AiItineraryActivityDto(
            old.activityId(),
            req.title() != null && !req.title().isBlank() ? req.title().strip() : old.title(),
            req.category() != null && !req.category().isBlank() ? req.category().strip() : old.category(),
            req.description() != null ? req.description().strip() : old.description(),
            req.placeName() != null && !req.placeName().isBlank() ? req.placeName().strip() : old.placeName(),
            req.address() != null ? req.address().strip() : old.address(),
            old.latitude(),
            old.longitude(),
            req.startTime() != null ? req.startTime().strip() : old.startTime(),
            req.endTime() != null ? req.endTime().strip() : old.endTime(),
            req.durationMinutes() != null ? req.durationMinutes() : old.durationMinutes(),
            req.estimatedCost() != null ? req.estimatedCost() : old.estimatedCost(),
            req.costBasis() != null && !req.costBasis().isBlank() ? req.costBasis().strip() : old.costBasis(),
            req.transportationSuggestion() != null ? req.transportationSuggestion().strip() : old.transportationSuggestion(),
            req.travelTimeMinutes() != null ? req.travelTimeMinutes() : old.travelTimeMinutes(),
            old.recommendationReason(),
            req.preparationNotes() != null ? req.preparationNotes().strip() : old.preparationNotes(),
            old.verificationStatus(),
            old.alternativeSuggestions(),
            req.locked() != null ? req.locked() : old.isLocked()
        );

        List<AiItineraryDayDto> updatedDays = new ArrayList<>();
        for (AiItineraryDayDto d : current.days()) {
            List<AiItineraryActivityDto> acts = new ArrayList<>(d.activities());
            if (d.dayNumber() == located.dayNumber() && d.dayNumber() == targetDay) {
                acts.set(located.index(), updated);
            } else if (d.dayNumber() == located.dayNumber()) {
                acts.remove(located.index());
            } else if (d.dayNumber() == targetDay) {
                acts.add(updated);
            }
            updatedDays.add(withActivities(d, acts));
        }

        return commitChange(entity, current, updatedDays, prefs, "MANUAL_EDIT", "Cập nhật hoạt động: " + updated.title(), false);
    }

    @Transactional
    public AiItineraryResponse deleteActivity(Long userId, String itineraryId, String activityId, Integer expectedVersion) {
        AiItinerary entity = requireOwnedItinerary(userId, itineraryId);
        checkExpectedVersion(entity, expectedVersion);
        ItineraryValidationService.ValidatedItinerary current = readPayload(entity);
        TravelPreferencesRequest prefs = loadPreferences(entity);

        LocatedActivity located = findActivityOrThrow(current.days(), activityId);
        if (located.activity().isLocked()) {
            throw new BusinessException(
                HttpStatus.CONFLICT,
                "ACTIVITY_LOCKED",
                "Hoạt động \"" + located.activity().title() + "\" đang được khóa. Hãy mở khóa trước khi xóa."
            );
        }

        List<AiItineraryDayDto> updatedDays = new ArrayList<>();
        for (AiItineraryDayDto d : current.days()) {
            List<AiItineraryActivityDto> acts = new ArrayList<>(d.activities());
            if (d.dayNumber() == located.dayNumber()) {
                acts.remove(located.index());
            }
            updatedDays.add(withActivities(d, acts));
        }

        return commitChange(entity, current, updatedDays, prefs, "MANUAL_EDIT", "Xóa hoạt động: " + located.activity().title(), false);
    }

    // ==================== AI-T026: DRAG & DROP / REORDER (0 Credit) ====================

    @Transactional
    public AiItineraryResponse reorderActivity(Long userId, String itineraryId, ActivityReorderRequest req) {
        AiItinerary entity = requireOwnedItinerary(userId, itineraryId);
        checkExpectedVersion(entity, req.expectedVersion());
        ItineraryValidationService.ValidatedItinerary current = readPayload(entity);
        TravelPreferencesRequest prefs = loadPreferences(entity);

        LocatedActivity located = findActivityOrThrow(current.days(), req.activityId());
        validateDayRange(req.targetDayNumber(), current.days().size());

        if (located.activity().isLocked() && located.dayNumber() != req.targetDayNumber()) {
            throw new BusinessException(
                HttpStatus.CONFLICT,
                "ACTIVITY_LOCKED",
                "Hoạt động đã khóa không thể di chuyển sang ngày khác. Hãy mở khóa trước."
            );
        }

        AiItineraryActivityDto moving = located.activity();
        List<AiItineraryDayDto> updatedDays = new ArrayList<>();
        for (AiItineraryDayDto d : current.days()) {
            List<AiItineraryActivityDto> acts = new ArrayList<>(d.activities());
            if (d.dayNumber() == located.dayNumber()) {
                acts.remove(located.index());
            }
            if (d.dayNumber() == req.targetDayNumber()) {
                int insertAt = Math.max(0, Math.min(req.targetIndex(), acts.size()));
                acts.add(insertAt, moving);
            }
            updatedDays.add(withActivities(d, acts));
        }

        return commitChange(
            entity, current, updatedDays, prefs, "ACTIVITY_REORDER",
            "Sắp xếp lại: " + moving.title() + " → Ngày " + req.targetDayNumber(), false
        );
    }

    // ==================== AI-T027: MIX & MATCH OPTIONS (0 Credit) ====================

    @Transactional
    public AiItineraryResponse mixAndMatch(Long userId, String itineraryId, MixAndMatchRequest req) {
        AiItinerary entity = requireOwnedItinerary(userId, itineraryId);
        checkExpectedVersion(entity, req.expectedVersion());
        ItineraryValidationService.ValidatedItinerary current = readPayload(entity);
        TravelPreferencesRequest prefs = loadPreferences(entity);

        validateDayRange(req.targetDayNumber(), current.days().size());

        // Kiểm tra quyền sở hữu dữ liệu nguồn (không cho IDOR từ itinerary của user khác)
        if ("ITINERARY_ACTIVITY".equalsIgnoreCase(req.sourceType())) {
            itineraryRepo.findByIdAndUserId(req.sourceId(), userId)
                .orElseThrow(() -> new BusinessException(
                    HttpStatus.NOT_FOUND,
                    "SOURCE_ITINERARY_NOT_FOUND",
                    "Không tìm thấy lịch trình nguồn hoặc bạn không có quyền truy cập."
                ));
        } else {
            generationRepo.findByIdAndUserId(entity.getGenerationId(), userId)
                .orElseThrow(() -> new BusinessException(
                    HttpStatus.NOT_FOUND,
                    "AI_GENERATION_NOT_FOUND",
                    "Không tìm thấy phiên phương án gốc."
                ));
        }

        // Luôn tạo activityId hoàn toàn mới để không bao giờ chia sẻ tham chiếu hay làm thay đổi lịch trình nguồn
        AiItineraryActivityDto imported = new AiItineraryActivityDto(
            "d" + req.targetDayNumber() + "-mix-" + UUID.randomUUID().toString().substring(0, 6),
            req.title().strip(),
            req.category() != null && !req.category().isBlank() ? req.category().strip() : "Tham quan",
            req.description() != null ? req.description().strip() : "Kết hợp từ phương án " + req.sourceId(),
            req.placeName() != null && !req.placeName().isBlank() ? req.placeName().strip() : req.title().strip(),
            "",
            null,
            null,
            req.startTime() != null ? req.startTime().strip() : "14:00",
            req.endTime() != null ? req.endTime().strip() : "16:00",
            120,
            req.estimatedCost() != null ? req.estimatedCost() : 0L,
            "PER_GROUP",
            "",
            null,
            "Kết hợp thủ công từ phương án " + req.sourceId() + " (0 Credit)",
            "Kiểm tra khung giờ và chi phí thực tế sau khi kết hợp.",
            "NEEDS_CHECK",
            List.of(),
            Boolean.FALSE
        );

        List<AiItineraryDayDto> updatedDays = new ArrayList<>();
        for (AiItineraryDayDto d : current.days()) {
            List<AiItineraryActivityDto> acts = new ArrayList<>(d.activities());
            if (d.dayNumber() == req.targetDayNumber()) {
                acts.add(imported);
            }
            updatedDays.add(withActivities(d, acts));
        }

        return commitChange(
            entity, current, updatedDays, prefs, "OPTION_COMBINATION",
            "Kết hợp từ " + req.sourceId() + ": " + imported.title(), false
        );
    }

    // ==================== AI-T023: AI ACTIVITY REPLACEMENT (1 Credit propose, 0 Credit apply) ====================

    public ActivitySuggestionProposalResponse proposeActivityReplacement(
        Long userId,
        String itineraryId,
        String activityId,
        ActivitySuggestionRequest req
    ) {
        AiItinerary entity = requireOwnedItinerary(userId, itineraryId);
        ItineraryValidationService.ValidatedItinerary current = readPayload(entity);
        TravelPreferencesRequest prefs = loadPreferences(entity);
        LocatedActivity located = findActivityOrThrow(current.days(), activityId);

        if (located.activity().isLocked()) {
            throw new BusinessException(
                HttpStatus.CONFLICT,
                "ACTIVITY_LOCKED",
                "Hoạt động đang được khóa. Hãy mở khóa trước khi nhờ AI đề xuất thay thế."
            );
        }

        String idem = normalizeIdem(req.idempotencyKey());
        if (idem != null) {
            Optional<AiItineraryProposal> existing = proposalRepo.findByUserIdAndIdempotencyKey(userId, idem);
            if (existing.isPresent()) {
                AiItineraryProposal ex = existing.get();
                if ("PENDING".equals(ex.getStatus())) {
                    throw new BusinessException(HttpStatus.CONFLICT, "AI_REQUEST_IN_PROGRESS",
                        "Yêu cầu đề xuất thay thế này đang được xử lý. Vui lòng chờ trong giây lát.");
                }
                if (!"FAILED".equals(ex.getStatus())) {
                    return readSuggestionProposal(ex, usageService.getQuotaStatus(userId).creditsRemaining());
                }
            }
        }

        int creditCost = AiUsageService.CUSTOMIZATION_AI_CREDIT_COST;
        String instructionText = (req.reason() != null ? req.reason() : "") + " " + (req.customInstruction() != null ? req.customInstruction() : "");
        java.util.concurrent.atomic.AtomicReference<AiItineraryProposal> proposalRef = new java.util.concurrent.atomic.AtomicReference<>();
        AiUsageService.AtomicReservation reservation = usageService.reserveCreditWithRecord(
            userId,
            creditCost,
            () -> {
                AiItineraryProposal target;
                if (idem != null) {
                    Optional<AiItineraryProposal> existing = proposalRepo.findByUserIdAndIdempotencyKey(userId, idem);
                    if (existing.isPresent()) {
                        AiItineraryProposal ex = existing.get();
                        if ("PENDING".equals(ex.getStatus())) {
                            throw new BusinessException(HttpStatus.CONFLICT, "AI_REQUEST_IN_PROGRESS",
                                "Yêu cầu đề xuất thay thế này đang được xử lý. Vui lòng chờ trong giây lát.");
                        }
                        if (!"FAILED".equals(ex.getStatus())) {
                            throw new BusinessException(HttpStatus.CONFLICT, "AI_REQUEST_ALREADY_SUCCEEDED",
                                "Yêu cầu này đã hoàn tất trước đó. Vui lòng tải lại để xem kết quả.");
                        }
                        ex.resetForRetry(entity.getVersionNumber(), instructionText, creditCost);
                        target = proposalRepo.saveAndFlush(ex);
                    } else {
                        target = proposalRepo.saveAndFlush(new AiItineraryProposal(
                            UUID.randomUUID().toString(), itineraryId, userId, "ACTIVITY_REPLACEMENT",
                            located.dayNumber(), activityId, entity.getVersionNumber(), idem, instructionText,
                            props.getProvider(), props.getModel(), PromptBuilder.ACTIVITY_REPLACEMENT_PROMPT_VERSION, creditCost
                        ));
                    }
                } else {
                    target = proposalRepo.saveAndFlush(new AiItineraryProposal(
                        UUID.randomUUID().toString(), itineraryId, userId, "ACTIVITY_REPLACEMENT",
                        located.dayNumber(), activityId, entity.getVersionNumber(), null, instructionText,
                        props.getProvider(), props.getModel(), PromptBuilder.ACTIVITY_REPLACEMENT_PROMPT_VERSION, creditCost
                    ));
                }
                proposalRef.set(target);
                return target.getId();
            }
        );
        AiItineraryProposal proposal = proposalRef.get();
        int creditsAfter = reservation.creditsRemaining();
        String proposalRefId = proposal.getId();

        AiItineraryDayDto day = current.days().get(located.dayIndex());
        AiItineraryActivityDto prev = located.index() > 0 ? day.activities().get(located.index() - 1) : null;
        AiItineraryActivityDto next = located.index() + 1 < day.activities().size() ? day.activities().get(located.index() + 1) : null;

        long startMs = System.currentTimeMillis();
        try {
            String sys = promptBuilder.buildActivityReplacementSystemInstructions();
            String usr = promptBuilder.buildActivityReplacementUserPrompt(
                entity.getDestination(),
                located.dayNumber(),
                day.date(),
                located.activity(),
                prev,
                next,
                current.budget().remainingBudget(),
                req.reason(),
                req.customInstruction(),
                prefs != null ? prefs.avoidPlaces() : null
            );
            LlmCompletionResult llm = llmClient.generateJson(sys, usr);
            List<ActivitySuggestionItem> suggestions = validator.parseActivitySuggestions(llm.rawContent(), located.activity());

            long latency = System.currentTimeMillis() - startMs;
            proposal.markSucceeded(toJson(suggestions), llm.inputTokens(), llm.outputTokens(), latency);
            proposalRepo.saveAndFlush(proposal);

            return new ActivitySuggestionProposalResponse(
                proposal.getId(), itineraryId, activityId, located.dayNumber(),
                proposal.getBaseVersion(), proposal.getStatus(), suggestions,
                creditsAfter, llm.inputTokens(), llm.outputTokens(), latency
            );
        } catch (BusinessException ex) {
            proposal.markFailed(ex.getCode(), System.currentTimeMillis() - startMs);
            proposalRepo.saveAndFlush(proposal);
            usageService.refundCredit(userId, creditCost, proposalRefId);
            throw ex;
        } catch (Exception ex) {
            log.warn("AI activity replacement failed: {}", ex.getMessage());
            proposal.markFailed("AI_SUGGESTION_INVALID", System.currentTimeMillis() - startMs);
            proposalRepo.saveAndFlush(proposal);
            usageService.refundCredit(userId, creditCost, proposalRefId);
            throw new BusinessException(
                HttpStatus.BAD_GATEWAY,
                "AI_SUGGESTION_INVALID",
                "AI chưa tạo được phương án thay thế hợp lệ. Hệ thống đã hoàn lại " + creditCost + " AI Credit."
            );
        }
    }

    @Transactional
    public AiItineraryResponse applyActivitySuggestion(
        Long userId,
        String itineraryId,
        String activityId,
        ApplyActivitySuggestionRequest req
    ) {
        AiItinerary entity = requireOwnedItinerary(userId, itineraryId);
        AiItineraryProposal proposal = requireOwnedProposal(userId, req.proposalId(), itineraryId, "ACTIVITY_REPLACEMENT");
        checkProposalVersion(entity, proposal, req.expectedVersion());

        List<ActivitySuggestionItem> suggestions = readSuggestionList(proposal);
        ActivitySuggestionItem chosen = suggestions.stream()
            .filter(s -> req.suggestionId().equals(s.suggestionId()))
            .findFirst()
            .orElseThrow(() -> new BusinessException(
                HttpStatus.BAD_REQUEST,
                "SUGGESTION_NOT_FOUND",
                "Không tìm thấy đề xuất thay thế \"" + req.suggestionId() + "\"."
            ));

        ItineraryValidationService.ValidatedItinerary current = readPayload(entity);
        TravelPreferencesRequest prefs = loadPreferences(entity);
        LocatedActivity located = findActivityOrThrow(current.days(), activityId);
        AiItineraryActivityDto old = located.activity();

        AiItineraryActivityDto replacement = new AiItineraryActivityDto(
            old.activityId(),
            chosen.activityName(),
            chosen.category(),
            chosen.description(),
            chosen.placeName(),
            chosen.address(),
            null,
            null,
            old.startTime(),
            old.endTime(),
            chosen.durationMinutes(),
            chosen.estimatedCost(),
            old.costBasis(),
            old.transportationSuggestion(),
            chosen.estimatedTravelTime(),
            chosen.recommendationReason(),
            chosen.warnings() != null && !chosen.warnings().isEmpty() ? String.join("; ", chosen.warnings()) : old.preparationNotes(),
            chosen.verificationStatus(),
            List.of(),
            Boolean.FALSE
        );

        List<AiItineraryDayDto> updatedDays = new ArrayList<>();
        for (AiItineraryDayDto d : current.days()) {
            List<AiItineraryActivityDto> acts = new ArrayList<>(d.activities());
            if (d.dayNumber() == located.dayNumber()) {
                acts.set(located.index(), replacement);
            }
            updatedDays.add(withActivities(d, acts));
        }

        proposal.markApplied();
        proposalRepo.save(proposal);
        return commitChange(
            entity, current, updatedDays, prefs, "ACTIVITY_REPLACEMENT",
            "AI thay thế \"" + old.title() + "\" → \"" + replacement.title() + "\"", true
        );
    }

    // ==================== AI-T024: AI REGENERATE SINGLE DAY (1 Credit propose, 0 Credit apply) ====================

    public DayRegenerationProposalResponse proposeDayRegeneration(
        Long userId,
        String itineraryId,
        int dayNumber,
        DayRegenerateRequest req
    ) {
        AiItinerary entity = requireOwnedItinerary(userId, itineraryId);
        ItineraryValidationService.ValidatedItinerary current = readPayload(entity);
        TravelPreferencesRequest prefs = loadPreferences(entity);
        validateDayRange(dayNumber, current.days().size());

        String idem = normalizeIdem(req.idempotencyKey());
        if (idem != null) {
            Optional<AiItineraryProposal> existing = proposalRepo.findByUserIdAndIdempotencyKey(userId, idem);
            if (existing.isPresent()) {
                AiItineraryProposal ex = existing.get();
                if ("PENDING".equals(ex.getStatus())) {
                    throw new BusinessException(HttpStatus.CONFLICT, "AI_REQUEST_IN_PROGRESS",
                        "Yêu cầu tạo lại ngày này đang được xử lý. Vui lòng chờ trong giây lát.");
                }
                if (!"FAILED".equals(ex.getStatus())) {
                    return readDayProposal(ex, usageService.getQuotaStatus(userId).creditsRemaining());
                }
            }
        }

        int creditCost = AiUsageService.CUSTOMIZATION_AI_CREDIT_COST;
        String instructionText = (req.goal() != null ? req.goal() : "") + " " + (req.customInstruction() != null ? req.customInstruction() : "");
        java.util.concurrent.atomic.AtomicReference<AiItineraryProposal> proposalRef = new java.util.concurrent.atomic.AtomicReference<>();
        AiUsageService.AtomicReservation reservation = usageService.reserveCreditWithRecord(
            userId,
            creditCost,
            () -> {
                AiItineraryProposal target;
                if (idem != null) {
                    Optional<AiItineraryProposal> existing = proposalRepo.findByUserIdAndIdempotencyKey(userId, idem);
                    if (existing.isPresent()) {
                        AiItineraryProposal ex = existing.get();
                        if ("PENDING".equals(ex.getStatus())) {
                            throw new BusinessException(HttpStatus.CONFLICT, "AI_REQUEST_IN_PROGRESS",
                                "Yêu cầu tạo lại ngày này đang được xử lý. Vui lòng chờ trong giây lát.");
                        }
                        if (!"FAILED".equals(ex.getStatus())) {
                            throw new BusinessException(HttpStatus.CONFLICT, "AI_REQUEST_ALREADY_SUCCEEDED",
                                "Yêu cầu này đã hoàn tất trước đó. Vui lòng tải lại để xem kết quả.");
                        }
                        ex.resetForRetry(entity.getVersionNumber(), instructionText, creditCost);
                        target = proposalRepo.saveAndFlush(ex);
                    } else {
                        target = proposalRepo.saveAndFlush(new AiItineraryProposal(
                            UUID.randomUUID().toString(), itineraryId, userId, "DAY_REGENERATION",
                            dayNumber, null, entity.getVersionNumber(), idem, instructionText,
                            props.getProvider(), props.getModel(), PromptBuilder.DAY_REGENERATION_PROMPT_VERSION, creditCost
                        ));
                    }
                } else {
                    target = proposalRepo.saveAndFlush(new AiItineraryProposal(
                        UUID.randomUUID().toString(), itineraryId, userId, "DAY_REGENERATION",
                        dayNumber, null, entity.getVersionNumber(), null, instructionText,
                        props.getProvider(), props.getModel(), PromptBuilder.DAY_REGENERATION_PROMPT_VERSION, creditCost
                    ));
                }
                proposalRef.set(target);
                return target.getId();
            }
        );
        AiItineraryProposal proposal = proposalRef.get();
        int creditsAfter = reservation.creditsRemaining();
        String proposalRefId = proposal.getId();

        AiItineraryDayDto oldDay = current.days().get(dayNumber - 1);
        List<AiItineraryActivityDto> locked = oldDay.activities().stream().filter(AiItineraryActivityDto::isLocked).toList();

        long startMs = System.currentTimeMillis();
        try {
            String sys = promptBuilder.buildDayRegenerationSystemInstructions();
            String usr = promptBuilder.buildDayRegenerationUserPrompt(
                entity.getDestination(),
                entity.getTravelerCount(),
                current.budget().remainingBudget(),
                oldDay,
                locked,
                req.goal(),
                req.customInstruction(),
                prefs != null ? prefs.avoidPlaces() : null
            );
            LlmCompletionResult llm = llmClient.generateJson(sys, usr);
            AiItineraryDayDto proposedDay = validator.parseSingleDayProposal(llm.rawContent(), oldDay, locked);

            // Preview warnings via Java validator on temporary days list
            List<AiItineraryDayDto> previewDays = new ArrayList<>(current.days());
            previewDays.set(dayNumber - 1, proposedDay);
            ItineraryValidationService.ValidatedItinerary previewVal = validator.revalidateEditedItinerary(
                current.title(), current.description(), previewDays, current.budget(), prefs,
                entity.getOptionEstimatedCostVnd(), entity.getTravelerCount()
            );
            AiItineraryDayDto validatedProposedDay = previewVal.days().get(dayNumber - 1);

            Set<String> oldTitles = new LinkedHashSet<>(oldDay.activities().stream().map(AiItineraryActivityDto::title).toList());
            Set<String> newTitles = new LinkedHashSet<>(validatedProposedDay.activities().stream().map(AiItineraryActivityDto::title).toList());
            List<String> removed = oldTitles.stream().filter(t -> !newTitles.contains(t)).toList();
            List<String> added = newTitles.stream().filter(t -> !oldTitles.contains(t)).toList();
            long costDiff = validatedProposedDay.estimatedDailyCost() - oldDay.estimatedDailyCost();

            StoredDayProposal stored = new StoredDayProposal(
                oldDay, validatedProposedDay, removed, added, costDiff, validatedProposedDay.warnings()
            );
            long latency = System.currentTimeMillis() - startMs;
            proposal.markSucceeded(toJson(stored), llm.inputTokens(), llm.outputTokens(), latency);
            proposalRepo.saveAndFlush(proposal);

            return new DayRegenerationProposalResponse(
                proposal.getId(), itineraryId, dayNumber, proposal.getBaseVersion(), proposal.getStatus(),
                oldDay, validatedProposedDay, removed, added, costDiff, validatedProposedDay.warnings(),
                creditsAfter, llm.inputTokens(), llm.outputTokens(), latency
            );
        } catch (BusinessException ex) {
            proposal.markFailed(ex.getCode(), System.currentTimeMillis() - startMs);
            proposalRepo.saveAndFlush(proposal);
            usageService.refundCredit(userId, creditCost, proposalRefId);
            throw ex;
        } catch (Exception ex) {
            log.warn("AI single-day regeneration failed: {}", ex.getMessage());
            proposal.markFailed("AI_DAY_REGEN_INVALID", System.currentTimeMillis() - startMs);
            proposalRepo.saveAndFlush(proposal);
            usageService.refundCredit(userId, creditCost, proposalRefId);
            throw new BusinessException(
                HttpStatus.BAD_GATEWAY,
                "AI_DAY_REGEN_INVALID",
                "AI chưa tạo lại được Ngày " + dayNumber + " hợp lệ. Hệ thống đã hoàn lại " + creditCost + " AI Credit."
            );
        }
    }

    @Transactional
    public AiItineraryResponse applyDayRegeneration(
        Long userId,
        String itineraryId,
        int dayNumber,
        ApplyDayRegenerationRequest req
    ) {
        AiItinerary entity = requireOwnedItinerary(userId, itineraryId);
        AiItineraryProposal proposal = requireOwnedProposal(userId, req.proposalId(), itineraryId, "DAY_REGENERATION");
        checkProposalVersion(entity, proposal, req.expectedVersion());

        StoredDayProposal stored = readStoredDayProposal(proposal);
        ItineraryValidationService.ValidatedItinerary current = readPayload(entity);
        TravelPreferencesRequest prefs = loadPreferences(entity);
        validateDayRange(dayNumber, current.days().size());

        List<AiItineraryDayDto> updatedDays = new ArrayList<>(current.days());
        updatedDays.set(dayNumber - 1, stored.proposedDay());

        proposal.markApplied();
        proposalRepo.save(proposal);
        return commitChange(
            entity, current, updatedDays, prefs, "DAY_REGENERATION",
            "AI tạo lại Ngày " + dayNumber + ": " + stored.proposedDay().title(), true
        );
    }

    // ==================== AI-T025: NATURAL LANGUAGE SCOPED ADJUSTMENT (1 Credit propose, 0 Credit apply) ====================

    public AdjustmentProposalResponse proposeNaturalLanguageAdjustment(
        Long userId,
        String itineraryId,
        NaturalLanguageAdjustmentRequest req
    ) {
        AiItinerary entity = requireOwnedItinerary(userId, itineraryId);
        ItineraryValidationService.ValidatedItinerary current = readPayload(entity);
        int scopedDay = req.targetDayNumber() != null ? req.targetDayNumber() : 1;
        validateDayRange(scopedDay, current.days().size());

        String idem = normalizeIdem(req.idempotencyKey());
        if (idem != null) {
            Optional<AiItineraryProposal> existing = proposalRepo.findByUserIdAndIdempotencyKey(userId, idem);
            if (existing.isPresent()) {
                AiItineraryProposal ex = existing.get();
                if ("PENDING".equals(ex.getStatus())) {
                    throw new BusinessException(HttpStatus.CONFLICT, "AI_REQUEST_IN_PROGRESS",
                        "Yêu cầu điều chỉnh lịch trình này đang được xử lý. Vui lòng chờ trong giây lát.");
                }
                if (!"FAILED".equals(ex.getStatus())) {
                    return readAdjustmentProposal(ex, usageService.getQuotaStatus(userId).creditsRemaining());
                }
            }
        }

        int creditCost = AiUsageService.CUSTOMIZATION_AI_CREDIT_COST;
        String instructionText = req.instruction().strip();
        java.util.concurrent.atomic.AtomicReference<AiItineraryProposal> proposalRef = new java.util.concurrent.atomic.AtomicReference<>();
        AiUsageService.AtomicReservation reservation = usageService.reserveCreditWithRecord(
            userId,
            creditCost,
            () -> {
                AiItineraryProposal target;
                if (idem != null) {
                    Optional<AiItineraryProposal> existing = proposalRepo.findByUserIdAndIdempotencyKey(userId, idem);
                    if (existing.isPresent()) {
                        AiItineraryProposal ex = existing.get();
                        if ("PENDING".equals(ex.getStatus())) {
                            throw new BusinessException(HttpStatus.CONFLICT, "AI_REQUEST_IN_PROGRESS",
                                "Yêu cầu điều chỉnh lịch trình này đang được xử lý. Vui lòng chờ trong giây lát.");
                        }
                        if (!"FAILED".equals(ex.getStatus())) {
                            throw new BusinessException(HttpStatus.CONFLICT, "AI_REQUEST_ALREADY_SUCCEEDED",
                                "Yêu cầu này đã hoàn tất trước đó. Vui lòng tải lại để xem kết quả.");
                        }
                        ex.resetForRetry(entity.getVersionNumber(), instructionText, creditCost);
                        target = proposalRepo.saveAndFlush(ex);
                    } else {
                        target = proposalRepo.saveAndFlush(new AiItineraryProposal(
                            UUID.randomUUID().toString(), itineraryId, userId, "AI_ADJUSTMENT",
                            scopedDay, null, entity.getVersionNumber(), idem, instructionText,
                            props.getProvider(), props.getModel(), PromptBuilder.NL_ADJUSTMENT_PROMPT_VERSION, creditCost
                        ));
                    }
                } else {
                    target = proposalRepo.saveAndFlush(new AiItineraryProposal(
                        UUID.randomUUID().toString(), itineraryId, userId, "AI_ADJUSTMENT",
                        scopedDay, null, entity.getVersionNumber(), null, instructionText,
                        props.getProvider(), props.getModel(), PromptBuilder.NL_ADJUSTMENT_PROMPT_VERSION, creditCost
                    ));
                }
                proposalRef.set(target);
                return target.getId();
            }
        );
        AiItineraryProposal proposal = proposalRef.get();
        int creditsAfter = reservation.creditsRemaining();
        String proposalRefId = proposal.getId();

        long startMs = System.currentTimeMillis();
        try {
            AiItineraryDayDto dayObj = current.days().get(scopedDay - 1);
            String sys = promptBuilder.buildNaturalLanguageAdjustmentSystemInstructions();
            String usr = promptBuilder.buildNaturalLanguageAdjustmentUserPrompt(
                entity.getDestination(), current.days().size(), dayObj, req.instruction().strip()
            );
            LlmCompletionResult llm = llmClient.generateJson(sys, usr);
            ItineraryValidationService.ParsedAdjustment parsed = validator.parseNaturalLanguageAdjustment(llm.rawContent(), scopedDay);

            // Check if any operation tries to mutate a locked activity -> warn clearly in preview
            Set<String> lockedIds = new HashSet<>();
            for (AiItineraryActivityDto a : dayObj.activities()) {
                if (a.isLocked()) lockedIds.add(a.activityId());
            }
            List<AiItineraryWarningDto> previewWarnings = new ArrayList<>();
            List<AdjustmentOperationDto> safeOps = new ArrayList<>();
            for (AdjustmentOperationDto op : parsed.operations()) {
                if (op.targetActivityId() != null && lockedIds.contains(op.targetActivityId())) {
                    previewWarnings.add(new AiItineraryWarningDto(
                        "WARNING", "LOCKED_ACTIVITY_SKIPPED", scopedDay, op.targetActivityId(),
                        "Thao tác trên hoạt động đã khóa (" + op.targetActivityId() + ") đã được tự động bỏ qua để bảo vệ lịch trình.",
                        "Mở khóa hoạt động nếu bạn muốn AI chỉnh sửa mục này."
                    ));
                    continue;
                }
                safeOps.add(op);
            }

            StoredAdjustment stored = new StoredAdjustment(parsed.summary(), safeOps, previewWarnings);
            long latency = System.currentTimeMillis() - startMs;
            proposal.markSucceeded(toJson(stored), llm.inputTokens(), llm.outputTokens(), latency);
            proposalRepo.saveAndFlush(proposal);

            return new AdjustmentProposalResponse(
                proposal.getId(), itineraryId, scopedDay, proposal.getBaseVersion(), proposal.getStatus(),
                parsed.summary(), safeOps, previewWarnings, creditsAfter, llm.inputTokens(), llm.outputTokens(), latency
            );
        } catch (BusinessException ex) {
            proposal.markFailed(ex.getCode(), System.currentTimeMillis() - startMs);
            proposalRepo.saveAndFlush(proposal);
            usageService.refundCredit(userId, creditCost, proposalRefId);
            throw ex;
        } catch (Exception ex) {
            log.warn("AI natural language adjustment failed: {}", ex.getMessage());
            proposal.markFailed("AI_ADJUSTMENT_INVALID", System.currentTimeMillis() - startMs);
            proposalRepo.saveAndFlush(proposal);
            usageService.refundCredit(userId, creditCost, proposalRefId);
            throw new BusinessException(
                HttpStatus.BAD_GATEWAY,
                "AI_ADJUSTMENT_INVALID",
                "AI chưa phân tích được yêu cầu điều chỉnh hợp lệ. Hệ thống đã hoàn lại " + creditCost + " AI Credit."
            );
        }
    }

    @Transactional
    public AiItineraryResponse applyNaturalLanguageAdjustment(
        Long userId,
        String itineraryId,
        String proposalId,
        ApplyAdjustmentRequest req
    ) {
        AiItinerary entity = requireOwnedItinerary(userId, itineraryId);
        AiItineraryProposal proposal = requireOwnedProposal(userId, proposalId, itineraryId, "AI_ADJUSTMENT");
        checkProposalVersion(entity, proposal, req != null ? req.expectedVersion() : null);

        StoredAdjustment stored = readStoredAdjustment(proposal);
        ItineraryValidationService.ValidatedItinerary current = readPayload(entity);
        TravelPreferencesRequest prefs = loadPreferences(entity);

        List<AiItineraryDayDto> workingDays = new ArrayList<>();
        for (AiItineraryDayDto d : current.days()) {
            workingDays.add(withActivities(d, new ArrayList<>(d.activities())));
        }

        for (AdjustmentOperationDto op : stored.operations()) {
            applySingleSafeOperation(workingDays, op);
        }

        proposal.markApplied();
        proposalRepo.save(proposal);
        return commitChange(entity, current, workingDays, prefs, "AI_ADJUSTMENT", "AI điều chỉnh: " + stored.summary(), true);
    }

    private void applySingleSafeOperation(List<AiItineraryDayDto> days, AdjustmentOperationDto op) {
        int dayIdx = Math.max(0, Math.min((op.dayNumber() != null ? op.dayNumber() : 1) - 1, days.size() - 1));
        switch (op.operation()) {
            case "ADD_ACTIVITY" -> {
                List<AiItineraryActivityDto> acts = new ArrayList<>(days.get(dayIdx).activities());
                acts.add(new AiItineraryActivityDto(
                    "d" + (dayIdx + 1) + "-adj-" + UUID.randomUUID().toString().substring(0, 6),
                    op.title() != null ? op.title() : "Hoạt động bổ sung",
                    op.category() != null ? op.category() : "Hoạt động khác",
                    op.description() != null ? op.description() : "",
                    op.placeName() != null ? op.placeName() : (op.title() != null ? op.title() : "Địa điểm gợi ý"),
                    "", null, null,
                    op.startTime() != null ? op.startTime() : "16:00",
                    op.endTime() != null ? op.endTime() : "17:30",
                    90, op.estimatedCost() != null ? op.estimatedCost() : 0L,
                    "PER_GROUP", "", null,
                    op.reason() != null ? op.reason() : "Điều chỉnh theo yêu cầu người dùng",
                    "Kiểm tra thực tế trước khi đi.", "UNVERIFIED", List.of(), Boolean.FALSE
                ));
                days.set(dayIdx, withActivities(days.get(dayIdx), acts));
            }
            case "REMOVE_ACTIVITY" -> {
                if (op.targetActivityId() == null) return;
                for (int i = 0; i < days.size(); i++) {
                    List<AiItineraryActivityDto> acts = new ArrayList<>(days.get(i).activities());
                    acts.removeIf(a -> op.targetActivityId().equals(a.activityId()) && !a.isLocked());
                    days.set(i, withActivities(days.get(i), acts));
                }
            }
            case "UPDATE_ACTIVITY", "REPLACE_ACTIVITY", "UPDATE_TIME", "UPDATE_COST" -> {
                if (op.targetActivityId() == null) return;
                for (int i = 0; i < days.size(); i++) {
                    List<AiItineraryActivityDto> acts = new ArrayList<>(days.get(i).activities());
                    for (int j = 0; j < acts.size(); j++) {
                        AiItineraryActivityDto a = acts.get(j);
                        if (op.targetActivityId().equals(a.activityId()) && !a.isLocked()) {
                            acts.set(j, new AiItineraryActivityDto(
                                a.activityId(),
                                op.title() != null ? op.title() : a.title(),
                                op.category() != null ? op.category() : a.category(),
                                op.description() != null ? op.description() : a.description(),
                                op.placeName() != null ? op.placeName() : a.placeName(),
                                a.address(), null, null,
                                op.startTime() != null ? op.startTime() : a.startTime(),
                                op.endTime() != null ? op.endTime() : a.endTime(),
                                a.durationMinutes(),
                                op.estimatedCost() != null ? op.estimatedCost() : a.estimatedCost(),
                                a.costBasis(), a.transportationSuggestion(), a.travelTimeMinutes(),
                                op.reason() != null && !op.reason().isBlank() ? op.reason() : a.recommendationReason(),
                                a.preparationNotes(), "UNVERIFIED", a.alternativeSuggestions(), a.isLocked()
                            ));
                        }
                    }
                    days.set(i, withActivities(days.get(i), acts));
                }
            }
            case "MOVE_ACTIVITY" -> {
                if (op.targetActivityId() == null || op.targetDayNumber() == null) return;
                int targetIdx = Math.max(0, Math.min(op.targetDayNumber() - 1, days.size() - 1));
                AiItineraryActivityDto moving = null;
                for (int i = 0; i < days.size(); i++) {
                    List<AiItineraryActivityDto> acts = new ArrayList<>(days.get(i).activities());
                    for (Iterator<AiItineraryActivityDto> it = acts.iterator(); it.hasNext(); ) {
                        AiItineraryActivityDto a = it.next();
                        if (op.targetActivityId().equals(a.activityId()) && !a.isLocked()) {
                            moving = a;
                            it.remove();
                            break;
                        }
                    }
                    days.set(i, withActivities(days.get(i), acts));
                }
                if (moving != null) {
                    List<AiItineraryActivityDto> targetActs = new ArrayList<>(days.get(targetIdx).activities());
                    targetActs.add(moving);
                    days.set(targetIdx, withActivities(days.get(targetIdx), targetActs));
                }
            }
            default -> { /* ADD_WARNING handled as informational */ }
        }
    }

    // ==================== AI-T029: VERSIONING, UNDO & REDO (0 Credit) ====================

    @Transactional(readOnly = true)
    public List<ItineraryVersionSummaryDto> listVersions(Long userId, String itineraryId) {
        requireOwnedItinerary(userId, itineraryId);
        return versionRepo.findByItineraryIdAndUserIdOrderByVersionNumberDesc(itineraryId, userId)
            .stream()
            .map(v -> new ItineraryVersionSummaryDto(
                v.getVersionNumber(),
                v.getChangeType(),
                v.getChangeSummary(),
                v.isAiGenerated(),
                v.getEstimatedTotalCostVnd(),
                v.getCreatedAt()
            ))
            .toList();
    }

    @Transactional
    public AiItineraryResponse restoreVersion(Long userId, String itineraryId, int targetVersionNumber) {
        AiItinerary entity = requireOwnedItinerary(userId, itineraryId);
        AiItineraryVersion snapshot = versionRepo.findByItineraryIdAndUserIdAndVersionNumber(itineraryId, userId, targetVersionNumber)
            .orElseThrow(() -> new BusinessException(
                HttpStatus.NOT_FOUND,
                "VERSION_NOT_FOUND",
                "Không tìm thấy phiên bản v" + targetVersionNumber + " của lịch trình này."
            ));

        // Lưu snapshot hiện tại trước khi khôi phục để người dùng có thể Redo
        saveSnapshotIfMissing(entity, "RESTORE_VERSION", "Sao lưu trước khi khôi phục v" + targetVersionNumber, false);

        ItineraryValidationService.ValidatedItinerary restoredPayload = readPayloadJson(snapshot.getPayloadJson());
        entity.applyCustomization(
            restoredPayload.budget().estimatedTotalCost(),
            restoredPayload.budget().estimatedCostPerPerson(),
            restoredPayload.budget().budgetDifferenceFromOption(),
            snapshot.getPayloadJson(),
            snapshot.getWarningsJson()
        );
        itineraryRepo.saveAndFlush(entity);

        saveVersionRecord(entity, "RESTORE_VERSION", "Khôi phục về phiên bản v" + targetVersionNumber, false);
        return toResponse(entity, restoredPayload);
    }

    // ==================== HELPERS ====================

    private AiItineraryResponse commitChange(
        AiItinerary entity,
        ItineraryValidationService.ValidatedItinerary previous,
        List<AiItineraryDayDto> updatedDays,
        TravelPreferencesRequest prefs,
        String changeType,
        String summary,
        boolean aiGenerated
    ) {
        // Đảm bảo phiên bản gốc (v1) luôn có snapshot để Undo được ngay từ lần chỉnh sửa đầu tiên
        saveSnapshotIfMissing(entity, "INITIAL_SNAPSHOT", "Phiên bản gốc trước khi chỉnh sửa", true);

        ItineraryValidationService.ValidatedItinerary revalidated = validator.revalidateEditedItinerary(
            previous.title(),
            previous.description(),
            updatedDays,
            previous.budget(),
            prefs,
            entity.getOptionEstimatedCostVnd(),
            entity.getTravelerCount()
        );

        String payloadJson = toJson(revalidated);
        String warningsJson = toJson(revalidated.warnings());
        entity.applyCustomization(
            revalidated.budget().estimatedTotalCost(),
            revalidated.budget().estimatedCostPerPerson(),
            revalidated.budget().budgetDifferenceFromOption(),
            payloadJson,
            warningsJson
        );
        itineraryRepo.saveAndFlush(entity);

        saveVersionRecord(entity, changeType, summary, aiGenerated);
        return toResponse(entity, revalidated);
    }

    private void saveSnapshotIfMissing(AiItinerary entity, String changeType, String summary, boolean aiGenerated) {
        if (versionRepo.findByItineraryIdAndUserIdAndVersionNumber(entity.getId(), entity.getUserId(), entity.getVersionNumber()).isEmpty()) {
            saveVersionRecord(entity, changeType, summary, aiGenerated);
        }
    }

    private void saveVersionRecord(AiItinerary entity, String changeType, String summary, boolean aiGenerated) {
        versionRepo.save(new AiItineraryVersion(
            UUID.randomUUID().toString(),
            entity.getId(),
            entity.getUserId(),
            entity.getVersionNumber(),
            changeType,
            summary != null && summary.length() > 300 ? summary.substring(0, 300) : summary,
            aiGenerated,
            entity.getItineraryPayloadJson(),
            entity.getWarningsJson(),
            entity.getEstimatedTotalCostVnd()
        ));

        // Giữ tối đa MAX_VERSIONS_PER_ITINERARY phiên bản để kiểm soát dung lượng DB
        List<AiItineraryVersion> all = versionRepo.findByItineraryIdAndUserIdOrderByVersionNumberDesc(entity.getId(), entity.getUserId());
        if (all.size() > MAX_VERSIONS_PER_ITINERARY) {
            versionRepo.deleteAll(all.subList(MAX_VERSIONS_PER_ITINERARY, all.size()));
        }
    }

    private AiItinerary requireOwnedItinerary(Long userId, String itineraryId) {
        return itineraryRepo.findByIdAndUserId(itineraryId, userId)
            .orElseThrow(() -> new BusinessException(
                HttpStatus.NOT_FOUND,
                "AI_ITINERARY_NOT_FOUND",
                "Không tìm thấy lịch trình AI hoặc bạn không có quyền truy cập."
            ));
    }

    private AiItineraryProposal requireOwnedProposal(Long userId, String proposalId, String itineraryId, String expectedType) {
        AiItineraryProposal p = proposalRepo.findByIdAndUserId(proposalId, userId)
            .filter(pr -> itineraryId.equals(pr.getItineraryId()) && expectedType.equals(pr.getProposalType()))
            .orElseThrow(() -> new BusinessException(
                HttpStatus.NOT_FOUND,
                "AI_PROPOSAL_NOT_FOUND",
                "Không tìm thấy đề xuất AI hoặc đề xuất không thuộc lịch trình này."
            ));
        if ("APPLIED".equals(p.getStatus())) {
            throw new BusinessException(HttpStatus.CONFLICT, "AI_PROPOSAL_ALREADY_APPLIED", "Đề xuất AI này đã được áp dụng trước đó.");
        }
        if (!"SUCCEEDED".equals(p.getStatus())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "AI_PROPOSAL_NOT_READY", "Đề xuất AI chưa sẵn sàng để áp dụng.");
        }
        return p;
    }

    private void checkExpectedVersion(AiItinerary entity, Integer expectedVersion) {
        if (expectedVersion != null && entity.getVersionNumber() != expectedVersion) {
            throw new BusinessException(
                HttpStatus.CONFLICT,
                "VERSION_CONFLICT",
                "Lịch trình đã được cập nhật lên phiên bản v" + entity.getVersionNumber()
                    + " (bản của bạn là v" + expectedVersion + "). Vui lòng tải lại để xem thay đổi mới nhất."
            );
        }
    }

    private void checkProposalVersion(AiItinerary entity, AiItineraryProposal proposal, Integer expectedVersion) {
        if (entity.getVersionNumber() != proposal.getBaseVersion()) {
            throw new BusinessException(
                HttpStatus.CONFLICT,
                "VERSION_CONFLICT",
                "Lịch trình đã thay đổi kể từ khi tạo đề xuất AI (v" + proposal.getBaseVersion()
                    + " → v" + entity.getVersionNumber() + "). Không thể ghi đè âm thầm — hãy kiểm tra lại lịch trình mới nhất."
            );
        }
        checkExpectedVersion(entity, expectedVersion);
    }

    private void validateDayRange(int dayNumber, int maxDays) {
        if (dayNumber < 1 || dayNumber > maxDays) {
            throw new BusinessException(
                HttpStatus.BAD_REQUEST,
                "INVALID_DAY_NUMBER",
                "Ngày " + dayNumber + " nằm ngoài thời gian chuyến đi (1 – " + maxDays + ")."
            );
        }
    }

    private record LocatedActivity(int dayIndex, int dayNumber, int index, AiItineraryActivityDto activity) {}

    private LocatedActivity findActivityOrThrow(List<AiItineraryDayDto> days, String activityId) {
        for (int dIdx = 0; dIdx < days.size(); dIdx++) {
            AiItineraryDayDto d = days.get(dIdx);
            List<AiItineraryActivityDto> acts = d.activities();
            for (int aIdx = 0; aIdx < acts.size(); aIdx++) {
                if (activityId.equals(acts.get(aIdx).activityId())) {
                    return new LocatedActivity(dIdx, d.dayNumber(), aIdx, acts.get(aIdx));
                }
            }
        }
        throw new BusinessException(
            HttpStatus.NOT_FOUND,
            "ACTIVITY_NOT_FOUND",
            "Không tìm thấy hoạt động \"" + activityId + "\" trong lịch trình này."
        );
    }

    private static AiItineraryDayDto withActivities(AiItineraryDayDto day, List<AiItineraryActivityDto> acts) {
        return new AiItineraryDayDto(
            day.dayNumber(), day.date(), day.title(), day.description(),
            day.estimatedDailyCost(), acts, day.accommodationSuggestion(), day.transportationSummary(), day.warnings()
        );
    }

    private TravelPreferencesRequest loadPreferences(AiItinerary entity) {
        return generationRepo.findByIdAndUserId(entity.getGenerationId(), entity.getUserId())
            .map(g -> {
                try {
                    return objectMapper.readValue(g.getPreferencesJson(), TravelPreferencesRequest.class);
                } catch (Exception e) {
                    return null;
                }
            })
            .orElse(null);
    }

    private ItineraryValidationService.ValidatedItinerary readPayload(AiItinerary entity) {
        return readPayloadJson(entity.getItineraryPayloadJson());
    }

    private ItineraryValidationService.ValidatedItinerary readPayloadJson(String json) {
        try {
            return objectMapper.readValue(json, ItineraryValidationService.ValidatedItinerary.class);
        } catch (Exception e) {
            throw new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, "AI_ITINERARY_CORRUPTED", "Không thể đọc dữ liệu lịch trình đã lưu.");
        }
    }

    private record StoredDayProposal(
        AiItineraryDayDto previousDay,
        AiItineraryDayDto proposedDay,
        List<String> removedActivityTitles,
        List<String> addedActivityTitles,
        long costDifference,
        List<AiItineraryWarningDto> newWarnings
    ) {}

    private record StoredAdjustment(
        String summary,
        List<AdjustmentOperationDto> operations,
        List<AiItineraryWarningDto> previewWarnings
    ) {}

    private List<ActivitySuggestionItem> readSuggestionList(AiItineraryProposal p) {
        try {
            return Arrays.asList(objectMapper.readValue(p.getProposalJson(), ActivitySuggestionItem[].class));
        } catch (Exception e) {
            throw new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, "PROPOSAL_CORRUPTED", "Không thể đọc danh sách đề xuất AI.");
        }
    }

    private ActivitySuggestionProposalResponse readSuggestionProposal(AiItineraryProposal p, Integer credits) {
        return new ActivitySuggestionProposalResponse(
            p.getId(), p.getItineraryId(), p.getTargetActivityId(), p.getTargetDayNumber(),
            p.getBaseVersion(), p.getStatus(), readSuggestionList(p), credits,
            p.getInputTokens(), p.getOutputTokens(), p.getLatencyMs()
        );
    }

    private StoredDayProposal readStoredDayProposal(AiItineraryProposal p) {
        try {
            return objectMapper.readValue(p.getProposalJson(), StoredDayProposal.class);
        } catch (Exception e) {
            throw new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, "PROPOSAL_CORRUPTED", "Không thể đọc đề xuất tạo lại ngày.");
        }
    }

    private DayRegenerationProposalResponse readDayProposal(AiItineraryProposal p, Integer credits) {
        StoredDayProposal s = readStoredDayProposal(p);
        return new DayRegenerationProposalResponse(
            p.getId(), p.getItineraryId(), p.getTargetDayNumber(), p.getBaseVersion(), p.getStatus(),
            s.previousDay(), s.proposedDay(), s.removedActivityTitles(), s.addedActivityTitles(),
            s.costDifference(), s.newWarnings(), credits, p.getInputTokens(), p.getOutputTokens(), p.getLatencyMs()
        );
    }

    private StoredAdjustment readStoredAdjustment(AiItineraryProposal p) {
        try {
            return objectMapper.readValue(p.getProposalJson(), StoredAdjustment.class);
        } catch (Exception e) {
            throw new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, "PROPOSAL_CORRUPTED", "Không thể đọc đề xuất điều chỉnh AI.");
        }
    }

    private AdjustmentProposalResponse readAdjustmentProposal(AiItineraryProposal p, Integer credits) {
        StoredAdjustment s = readStoredAdjustment(p);
        return new AdjustmentProposalResponse(
            p.getId(), p.getItineraryId(), p.getTargetDayNumber(), p.getBaseVersion(), p.getStatus(),
            s.summary(), s.operations(), s.previewWarnings(), credits,
            p.getInputTokens(), p.getOutputTokens(), p.getLatencyMs()
        );
    }

    private AiItineraryResponse toResponse(AiItinerary entity, ItineraryValidationService.ValidatedItinerary payload) {
        return new AiItineraryResponse(
            entity.getId(), entity.getGenerationId(), entity.getSelectedOptionId(), entity.getUserId(),
            entity.getTitle(), entity.getDescription(), entity.getDepartureLocation(), entity.getDestination(),
            entity.getStartDate().toString(), entity.getEndDate().toString(), entity.getDurationDays(),
            entity.getTravelerCount(), entity.getCurrency(), entity.getPace(), entity.getTravelStyle(),
            entity.getRequestedBudgetVnd(), entity.getEstimatedTotalCostVnd(), entity.getEstimatedCostPerPersonVnd(),
            payload.budget(), payload.days(), payload.warnings(), entity.getStatus(), entity.getPromptVersion(),
            entity.getProvider(), entity.getModel(), entity.getInputTokens(), entity.getOutputTokens(),
            entity.getLatencyMs(), null, false, entity.getVersionNumber(), entity.getCreatedAt(), entity.getUpdatedAt()
        );
    }

    private String toJson(Object obj) {
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (Exception e) {
            throw new IllegalStateException("Cannot serialize JSON", e);
        }
    }

    private static String normalizeIdem(String key) {
        if (key == null || key.isBlank()) return null;
        String clean = key.strip();
        return clean.length() > 80 ? clean.substring(0, 80) : clean;
    }
}
