package vn.tripmate.ai.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;
import vn.tripmate.ai.config.AiProperties;
import vn.tripmate.ai.dto.*;
import vn.tripmate.ai.entity.AiOptionGeneration;
import vn.tripmate.ai.prompt.PromptBuilder;
import vn.tripmate.ai.provider.LlmClient;
import vn.tripmate.ai.provider.LlmCompletionResult;
import vn.tripmate.ai.repository.AiOptionGenerationRepository;
import vn.tripmate.ai.validation.AiResponseValidator;
import vn.tripmate.destination.service.DestinationService;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.exception.ResourceNotFoundException;

import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class AiOptionPlannerService {
    private static final Logger log = LoggerFactory.getLogger(AiOptionPlannerService.class);
    private static final String DISCLAIMER =
        "Các phương án và mức chi phí do AI gợi ý mang tính tham khảo. Vui lòng kiểm tra giá thực tế, giờ mở cửa và tình trạng phòng trước khi đặt.";

    private final LlmClient llmClient;
    private final PromptBuilder promptBuilder;
    private final AiResponseValidator validator;
    private final AiUsageService usageService;
    private final AiOptionGenerationRepository generationRepo;
    private final DestinationService destinationService;
    private final AiProperties props;
    private final ObjectMapper objectMapper;

    public AiOptionPlannerService(
        LlmClient llmClient,
        PromptBuilder promptBuilder,
        AiResponseValidator validator,
        AiUsageService usageService,
        AiOptionGenerationRepository generationRepo,
        DestinationService destinationService,
        AiProperties props,
        ObjectMapper objectMapper
    ) {
        this.llmClient = llmClient;
        this.promptBuilder = promptBuilder;
        this.validator = validator;
        this.usageService = usageService;
        this.generationRepo = generationRepo;
        this.destinationService = destinationService;
        this.props = props;
        this.objectMapper = objectMapper;
    }

    public AiOptionsResponse generateThreeOptions(Long userId, TravelPreferencesRequest req) {
        // 1. Validate toàn bộ ràng buộc nghiệp vụ TRƯỚC khi trừ quota (0 credit nếu input lỗi)
        int durationDays = validateBusinessRules(req);

        // 2. Kiểm tra Idempotency Key (0 credit nếu SUCCEEDED hoặc PENDING)
        String idemKey = (req.idempotencyKey() != null && !req.idempotencyKey().isBlank())
            ? req.idempotencyKey().strip()
            : null;
        if (idemKey != null) {
            Optional<AiOptionGeneration> existing = generationRepo.findByUserIdAndIdempotencyKey(userId, idemKey);
            if (existing.isPresent()) {
                AiOptionGeneration ex = existing.get();
                if ("SUCCEEDED".equals(ex.getStatus())) {
                    return toResponse(ex, usageService.getQuotaStatus(userId).creditsRemaining());
                }
                if ("PENDING".equals(ex.getStatus())) {
                    throw new BusinessException(
                        HttpStatus.CONFLICT,
                        "AI_REQUEST_IN_PROGRESS",
                        "Yêu cầu tạo phương án AI này đang được xử lý. Vui lòng chờ trong giây lát."
                    );
                }
            }
        }

        String initialDest = (req.undecidedDestination() || req.destination() == null || req.destination().isBlank())
            ? "Đề xuất theo sở thích"
            : req.destination().strip();
        String prefsJson = toJson(req);

        // 3. Ghi/reset bản ghi PENDING và trừ 1 credit NGUYÊN TỬ dưới cùng khóa PESSIMISTIC_WRITE (G1 + G2)
        java.util.concurrent.atomic.AtomicReference<AiOptionGeneration> recordRef = new java.util.concurrent.atomic.AtomicReference<>();
        AiUsageService.AtomicReservation reservation = usageService.reserveCreditWithRecord(
            userId,
            AiUsageService.GENERATION_CREDIT_COST,
            () -> {
                AiOptionGeneration target;
                if (idemKey != null) {
                    Optional<AiOptionGeneration> existing = generationRepo.findByUserIdAndIdempotencyKey(userId, idemKey);
                    if (existing.isPresent()) {
                        AiOptionGeneration ex = existing.get();
                        if ("PENDING".equals(ex.getStatus())) {
                            throw new BusinessException(
                                HttpStatus.CONFLICT,
                                "AI_REQUEST_IN_PROGRESS",
                                "Yêu cầu tạo phương án AI này đang được xử lý. Vui lòng chờ trong giây lát."
                            );
                        }
                        if ("SUCCEEDED".equals(ex.getStatus())) {
                            throw new BusinessException(
                                HttpStatus.CONFLICT,
                                "AI_REQUEST_ALREADY_SUCCEEDED",
                                "Yêu cầu này đã hoàn tất trước đó. Vui lòng tải lại để xem kết quả."
                            );
                        }
                        ex.resetForRetry(
                            initialDest, req.startDate(), req.endDate(), durationDays,
                            req.travelerCount(), req.resolveEffectiveTotalBudget(), prefsJson,
                            PromptBuilder.PROMPT_VERSION, props.getProvider(), props.getModel(),
                            AiUsageService.GENERATION_CREDIT_COST
                        );
                        target = generationRepo.saveAndFlush(ex);
                    } else {
                        target = generationRepo.saveAndFlush(new AiOptionGeneration(
                            UUID.randomUUID().toString(), userId, idemKey, initialDest,
                            req.startDate(), req.endDate(), durationDays, req.travelerCount(),
                            req.resolveEffectiveTotalBudget(), prefsJson,
                            PromptBuilder.PROMPT_VERSION, props.getProvider(), props.getModel(),
                            AiUsageService.GENERATION_CREDIT_COST
                        ));
                    }
                } else {
                    target = generationRepo.saveAndFlush(new AiOptionGeneration(
                        UUID.randomUUID().toString(), userId, null, initialDest,
                        req.startDate(), req.endDate(), durationDays, req.travelerCount(),
                        req.resolveEffectiveTotalBudget(), prefsJson,
                        PromptBuilder.PROMPT_VERSION, props.getProvider(), props.getModel(),
                        AiUsageService.GENERATION_CREDIT_COST
                    ));
                }
                recordRef.set(target);
                return target.getId();
            }
        );
        AiOptionGeneration record = recordRef.get();
        int creditsRemaining = reservation.creditsRemaining();
        String generationId = record.getId();

        long startMs = System.currentTimeMillis();
        try {
            String systemInstruction = promptBuilder.buildSystemInstructions();
            String groundingBlock = destinationService.buildGroundingPromptBlock(
                req.destination(), req.interests(), req.avoidPlaces(), req.budgetPerPersonVnd()
            );
            String userPrompt = promptBuilder.buildUserPrompt(req) + groundingBlock;

            LlmCompletionResult llmResult = llmClient.generateJson(systemInstruction, userPrompt);
            AiResponseValidator.ValidatedAiPayload validated;
            try {
                validated = validator.parseAndValidate(llmResult.rawContent(), req, durationDays);
            } catch (BusinessException firstParseError) {
                // Tối đa 1 lần yêu cầu sửa JSON nếu LLM trả sai format
                log.warn("AI JSON validation failed on first attempt ({}), requesting single repair", firstParseError.getCode());
                String repairPrompt = userPrompt + "\n\nLƯU Ý SỬA LỖI: Phản hồi trước bị lỗi (" + firstParseError.getMessage()
                    + "). Hãy trả về ĐÚNG JSON hợp lệ gồm đúng 3 phương án khác biệt với đầy đủ budgetBreakdown số nguyên >= 0.";
                llmResult = llmClient.generateJson(systemInstruction, repairPrompt);
                validated = validator.parseAndValidate(llmResult.rawContent(), req, durationDays);
            }

            StoredResult stored = new StoredResult(
                validated.destination(),
                validated.budgetExceeded(),
                validated.budgetWarning(),
                validated.options()
            );

            long latencyMs = System.currentTimeMillis() - startMs;
            record.markSucceeded(
                validated.destination(),
                toJson(stored),
                llmResult.inputTokens(),
                llmResult.outputTokens(),
                latencyMs
            );
            generationRepo.saveAndFlush(record);

            return toResponse(record, creditsRemaining);
        } catch (BusinessException ex) {
            record.markFailed(ex.getCode(), System.currentTimeMillis() - startMs);
            generationRepo.saveAndFlush(record);
            usageService.refundCredit(userId, AiUsageService.GENERATION_CREDIT_COST, generationId);
            throw ex;
        } catch (Exception ex) {
            log.error("Unexpected error during AI 3-option generation", ex);
            record.markFailed("AI_INTERNAL_ERROR", System.currentTimeMillis() - startMs);
            generationRepo.saveAndFlush(record);
            usageService.refundCredit(userId, AiUsageService.GENERATION_CREDIT_COST, generationId);
            throw new BusinessException(
                HttpStatus.BAD_GATEWAY,
                "AI_UNAVAILABLE",
                "Không thể tạo phương án AI lúc này. Lượt AI Credit của bạn đã được hoàn lại."
            );
        }
    }

    @Transactional(readOnly = true)
    public List<AiOptionsResponse> getHistory(Long userId) {
        int remaining = usageService.getQuotaStatus(userId).creditsRemaining();
        return generationRepo.findTop10ByUserIdAndStatusOrderByCreatedAtDesc(userId, "SUCCEEDED")
            .stream()
            .map(g -> toResponse(g, remaining))
            .toList();
    }

    @Transactional(readOnly = true)
    public AiOptionsResponse getGeneration(Long userId, String generationId) {
        AiOptionGeneration gen = generationRepo.findByIdAndUserId(generationId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy kết quả AI yêu cầu hoặc bạn không có quyền truy cập."));
        return toResponse(gen, usageService.getQuotaStatus(userId).creditsRemaining());
    }

    @Transactional
    public AiOptionsResponse selectOption(Long userId, String generationId, String optionId) {
        AiOptionGeneration gen = generationRepo.findByIdAndUserId(generationId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy kết quả AI yêu cầu."));

        StoredResult stored = fromJson(gen.getResultJson(), StoredResult.class);
        List<TravelOptionDto> customOptions = readCustomOptions(gen);
        boolean existsInMain = stored != null && stored.options().stream().anyMatch(o -> o.optionId().equals(optionId));
        boolean existsInCustom = customOptions.stream().anyMatch(o -> o.optionId().equals(optionId));
        if (!existsInMain && !existsInCustom) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_OPTION_ID", "Mã phương án được chọn không tồn tại trong kết quả này.");
        }

        gen.selectOption(optionId);
        generationRepo.saveAndFlush(gen);
        return toResponse(gen, usageService.getQuotaStatus(userId).creditsRemaining());
    }

    @Transactional
    public AiOptionsResponse restoreOriginalOption(Long userId, String generationId, String optionId) {
        AiOptionGeneration gen = generationRepo.findByIdAndUserId(generationId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy kết quả AI yêu cầu."));

        if (gen.getOriginalResultJson() == null || gen.getOriginalResultJson().isBlank()) {
            return toResponse(gen, usageService.getQuotaStatus(userId).creditsRemaining());
        }

        StoredResult original = fromJson(gen.getOriginalResultJson(), StoredResult.class);
        StoredResult current = fromJson(gen.getResultJson(), StoredResult.class);
        if (original == null || current == null) {
            return toResponse(gen, usageService.getQuotaStatus(userId).creditsRemaining());
        }

        Optional<TravelOptionDto> origOpt = original.options().stream()
            .filter(o -> o.optionId().equals(optionId))
            .findFirst();
        if (origOpt.isEmpty()) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_OPTION_ID", "Không tìm thấy bản gốc cho phương án này.");
        }

        List<TravelOptionDto> updated = new ArrayList<>();
        for (TravelOptionDto o : current.options()) {
            updated.add(o.optionId().equals(optionId) ? origOpt.get() : o);
        }

        Map<String, List<String>> constraints = new LinkedHashMap<>(readOptionConstraints(gen));
        constraints.remove(optionId);

        StoredResult nextStored = new StoredResult(
            current.destination(),
            current.budgetExceeded(),
            current.budgetWarning(),
            updated
        );
        gen.updateOptionsState(
            toJson(nextStored),
            gen.getCustomOptionsJson(),
            constraints.isEmpty() ? null : toJson(constraints)
        );
        generationRepo.saveAndFlush(gen);
        return toResponse(gen, usageService.getQuotaStatus(userId).creditsRemaining());
    }

    public int validateBusinessRules(TravelPreferencesRequest req) {
        if (req.endDate().isBefore(req.startDate())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_DATES", "Ngày kết thúc không được trước ngày khởi hành.");
        }
        long days = ChronoUnit.DAYS.between(req.startDate(), req.endDate()) + 1;
        if (days > props.getMaxTripDays()) {
            throw new BusinessException(
                HttpStatus.BAD_REQUEST,
                "TRIP_TOO_LONG",
                "AI Travel Planner hiện hỗ trợ tối đa " + props.getMaxTripDays() + " ngày mỗi lần tạo phương án."
            );
        }
        if (!req.undecidedDestination() && (req.destination() == null || req.destination().isBlank())) {
            throw new BusinessException(
                HttpStatus.BAD_REQUEST,
                "DESTINATION_REQUIRED",
                "Vui lòng nhập điểm đến hoặc chọn \"Chưa biết nên đi đâu\"."
            );
        }
        int children = req.childrenCount() == null ? 0 : req.childrenCount();
        int seniors = req.seniorsCount() == null ? 0 : req.seniorsCount();
        if (children + seniors > req.travelerCount()) {
            throw new BusinessException(
                HttpStatus.BAD_REQUEST,
                "INVALID_TRAVELER_BREAKDOWN",
                "Tổng số trẻ em và người lớn tuổi không thể vượt quá tổng số người tham gia."
            );
        }
        return (int) days;
    }

    public AiOptionsResponse toResponse(AiOptionGeneration gen, int creditsRemaining) {
        StoredResult stored = fromJson(gen.getResultJson(), StoredResult.class);
        StoredResult original = fromJson(gen.getOriginalResultJson(), StoredResult.class);
        List<TravelOptionDto> currentOptions = stored != null && stored.options() != null ? stored.options() : List.of();
        List<TravelOptionDto> customOptions = readCustomOptions(gen);
        Map<String, List<String>> constraints = readOptionConstraints(gen);

        Map<String, Boolean> modifiedMap = new LinkedHashMap<>();
        if (original != null && original.options() != null) {
            Map<String, TravelOptionDto> origById = new LinkedHashMap<>();
            for (TravelOptionDto o : original.options()) origById.put(o.optionId(), o);
            for (TravelOptionDto cur : currentOptions) {
                TravelOptionDto orig = origById.get(cur.optionId());
                if (orig != null && !orig.equals(cur)) {
                    modifiedMap.put(cur.optionId(), true);
                }
            }
        }

        return new AiOptionsResponse(
            gen.getId(),
            gen.getDestination(),
            gen.getDurationDays(),
            gen.getTravelerCount(),
            "VND",
            gen.getRequestedBudgetVnd(),
            stored != null && stored.budgetExceeded(),
            stored != null ? stored.budgetWarning() : null,
            DISCLAIMER,
            gen.getSelectedOptionId(),
            gen.getPromptVersion(),
            gen.getProvider(),
            gen.getModel(),
            gen.getInputTokens(),
            gen.getOutputTokens(),
            gen.getCreditsCharged(),
            creditsRemaining,
            gen.getCreatedAt(),
            currentOptions,
            gen.getOptionsVersion(),
            customOptions,
            modifiedMap,
            constraints
        );
    }

    public List<TravelOptionDto> readCustomOptions(AiOptionGeneration gen) {
        if (gen.getCustomOptionsJson() == null || gen.getCustomOptionsJson().isBlank()) return List.of();
        try {
            List<TravelOptionDto> list = objectMapper.readValue(
                gen.getCustomOptionsJson(),
                new TypeReference<List<TravelOptionDto>>() {}
            );
            return list != null ? list : List.of();
        } catch (Exception ex) {
            return List.of();
        }
    }

    public Map<String, List<String>> readOptionConstraints(AiOptionGeneration gen) {
        if (gen.getOptionConstraintsJson() == null || gen.getOptionConstraintsJson().isBlank()) return Map.of();
        try {
            Map<String, List<String>> map = objectMapper.readValue(
                gen.getOptionConstraintsJson(),
                new TypeReference<Map<String, List<String>>>() {}
            );
            return map != null ? map : Map.of();
        } catch (Exception ex) {
            return Map.of();
        }
    }

    private String toJson(Object value) {
        return objectMapper.writeValueAsString(value);
    }

    private <T> T fromJson(String json, Class<T> type) {
        if (json == null || json.isBlank()) return null;
        return objectMapper.readValue(json, type);
    }

    private record StoredResult(
        String destination,
        boolean budgetExceeded,
        String budgetWarning,
        List<TravelOptionDto> options
    ) {}
}
