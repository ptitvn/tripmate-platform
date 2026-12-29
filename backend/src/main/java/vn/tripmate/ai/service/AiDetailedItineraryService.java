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
import vn.tripmate.ai.entity.AiItinerary;
import vn.tripmate.ai.entity.AiOptionGeneration;
import vn.tripmate.ai.prompt.PromptBuilder;
import vn.tripmate.ai.provider.LlmClient;
import vn.tripmate.ai.provider.LlmCompletionResult;
import vn.tripmate.ai.repository.AiItineraryRepository;
import vn.tripmate.ai.repository.AiOptionGenerationRepository;
import vn.tripmate.ai.validation.ItineraryValidationService;
import vn.tripmate.destination.service.DestinationService;
import vn.tripmate.exception.BusinessException;

import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class AiDetailedItineraryService {
    private static final Logger log = LoggerFactory.getLogger(AiDetailedItineraryService.class);

    private final AiOptionGenerationRepository generationRepo;
    private final AiItineraryRepository itineraryRepo;
    private final AiUsageService usageService;
    private final PromptBuilder promptBuilder;
    private final LlmClient llmClient;
    private final ItineraryValidationService validator;
    private final DestinationService destinationService;
    private final AiProperties props;
    private final ObjectMapper objectMapper;

    public AiDetailedItineraryService(
        AiOptionGenerationRepository generationRepo,
        AiItineraryRepository itineraryRepo,
        AiUsageService usageService,
        PromptBuilder promptBuilder,
        LlmClient llmClient,
        ItineraryValidationService validator,
        DestinationService destinationService,
        AiProperties props,
        ObjectMapper objectMapper
    ) {
        this.generationRepo = generationRepo;
        this.itineraryRepo = itineraryRepo;
        this.usageService = usageService;
        this.promptBuilder = promptBuilder;
        this.llmClient = llmClient;
        this.validator = validator;
        this.destinationService = destinationService;
        this.props = props;
        this.objectMapper = objectMapper;
    }

    public AiItineraryResponse generateDetailedItinerary(Long userId, GenerateItineraryRequest req) {
        String generationId = req.generationId().strip();
        String optionId = req.optionId().strip();

        // 1. Kiểm tra tồn tại & quyền sở hữu của Generation (404 nếu không tồn tại hoặc thuộc user khác)
        AiOptionGeneration generation = generationRepo.findByIdAndUserId(generationId, userId)
            .orElseThrow(() -> new BusinessException(
                HttpStatus.NOT_FOUND,
                "AI_GENERATION_NOT_FOUND",
                "Không tìm thấy phiên phương án AI hoặc bạn không có quyền truy cập."
            ));

        if (!"SUCCEEDED".equals(generation.getStatus()) || generation.getResultJson() == null) {
            throw new BusinessException(
                HttpStatus.BAD_REQUEST,
                "AI_GENERATION_NOT_READY",
                "Phiên phương án AI chưa sẵn sàng để tạo lịch trình chi tiết."
            );
        }

        // 2. Tải TravelPreferencesRequest và TravelOptionDto đã lưu từ Database (gồm cả 3 bản gốc và bản tùy chỉnh)
        TravelPreferencesRequest prefs = readPreferences(generation);
        StoredOptionsPayload savedOptions = readSavedOptions(generation);
        List<TravelOptionDto> allAvailableOptions = new ArrayList<>(savedOptions.options());
        allAvailableOptions.addAll(readCustomOptions(generation));
        TravelOptionDto selectedOption = allAvailableOptions.stream()
            .filter(o -> optionId.equals(o.optionId()))
            .findFirst()
            .orElseThrow(() -> new BusinessException(
                HttpStatus.BAD_REQUEST,
                "INVALID_OPTION_ID",
                "Phương án \"" + optionId + "\" không tồn tại trong phiên tạo phương án này."
            ));
        int currentOptionVersion = Math.max(1, generation.getOptionsVersion());
        List<String> confirmedConstraints = readOptionConstraints(generation, optionId);

        // 3. Idempotency check (0 Credit)
        String idemKey = normalizeIdempotencyKey(req.idempotencyKey());
        if (idemKey != null) {
            Optional<AiItinerary> byIdem = itineraryRepo.findByUserIdAndIdempotencyKey(userId, idemKey);
            if (byIdem.isPresent()) {
                AiItinerary ex = byIdem.get();
                if ("SUCCEEDED".equals(ex.getStatus())) {
                    return toResponse(ex, usageService.getQuotaStatus(userId).creditsRemaining(), true);
                }
                if ("PENDING".equals(ex.getStatus())) {
                    throw new BusinessException(
                        HttpStatus.CONFLICT,
                        "AI_REQUEST_IN_PROGRESS",
                        "Yêu cầu tạo lịch trình chi tiết này đang được xử lý. Vui lòng chờ trong giây lát."
                    );
                }
            }
        }

        // 4. Tái sử dụng lịch trình đã có nếu cùng (userId, generationId, optionId, optionVersion) và chưa yêu cầu regenerate (0 Credit)
        if (!Boolean.TRUE.equals(req.regenerate())) {
            Optional<AiItinerary> existing = itineraryRepo
                .findFirstByUserIdAndGenerationIdAndSelectedOptionIdAndOptionVersionAndStatusOrderByCreatedAtDesc(
                    userId, generationId, optionId, currentOptionVersion, "SUCCEEDED"
                );
            if (existing.isPresent()) {
                return toResponse(existing.get(), usageService.getQuotaStatus(userId).creditsRemaining(), true);
            }
        }

        // 5. Cập nhật selectedOptionId trên generation nếu chưa chọn
        if (!optionId.equals(generation.getSelectedOptionId())) {
            generation.selectOption(optionId);
            generationRepo.save(generation);
        }

        // 6. Ghi/reset bản ghi PENDING và trừ 2 AI Credits NGUYÊN TỬ dưới cùng khóa PESSIMISTIC_WRITE (G1 + G2)
        int creditCost = AiUsageService.DETAILED_ITINERARY_CREDIT_COST;
        int durationDays = (int) (ChronoUnit.DAYS.between(prefs.startDate(), prefs.endDate()) + 1);
        String resolvedDestination = generation.getDestination() != null && !generation.getDestination().isBlank()
            ? generation.getDestination()
            : (prefs.destination() != null ? prefs.destination() : "Việt Nam");

        java.util.concurrent.atomic.AtomicReference<AiItinerary> entityRef = new java.util.concurrent.atomic.AtomicReference<>();
        AiUsageService.AtomicReservation reservation = usageService.reserveCreditWithRecord(
            userId,
            creditCost,
            () -> {
                AiItinerary target;
                if (idemKey != null) {
                    Optional<AiItinerary> byIdem = itineraryRepo.findByUserIdAndIdempotencyKey(userId, idemKey);
                    if (byIdem.isPresent()) {
                        AiItinerary ex = byIdem.get();
                        if ("PENDING".equals(ex.getStatus())) {
                            throw new BusinessException(HttpStatus.CONFLICT, "AI_REQUEST_IN_PROGRESS",
                                "Yêu cầu tạo lịch trình chi tiết này đang được xử lý. Vui lòng chờ trong giây lát.");
                        }
                        if ("SUCCEEDED".equals(ex.getStatus())) {
                            throw new BusinessException(HttpStatus.CONFLICT, "AI_REQUEST_ALREADY_SUCCEEDED",
                                "Yêu cầu này đã hoàn tất trước đó. Vui lòng tải lại để xem kết quả.");
                        }
                        ex.resetForRetry(currentOptionVersion, creditCost);
                        target = itineraryRepo.saveAndFlush(ex);
                    } else {
                        target = new AiItinerary(
                            UUID.randomUUID().toString(), generationId, optionId, userId, idemKey,
                            "Lịch trình " + resolvedDestination + " – " + selectedOption.title(),
                            prefs.origin(), resolvedDestination, prefs.startDate(), prefs.endDate(),
                            durationDays, prefs.travelerCount(), prefs.resolveEffectiveTotalBudget(),
                            selectedOption.estimatedTotalCost(),
                            selectedOption.pace() != null ? selectedOption.pace() : prefs.pace(),
                            selectedOption.travelStyle(), PromptBuilder.DETAILED_ITINERARY_PROMPT_VERSION,
                            props.getProvider(), props.getModel(), creditCost
                        );
                        target.setOptionVersion(currentOptionVersion);
                        target = itineraryRepo.saveAndFlush(target);
                    }
                } else {
                    target = new AiItinerary(
                        UUID.randomUUID().toString(), generationId, optionId, userId, null,
                        "Lịch trình " + resolvedDestination + " – " + selectedOption.title(),
                        prefs.origin(), resolvedDestination, prefs.startDate(), prefs.endDate(),
                        durationDays, prefs.travelerCount(), prefs.resolveEffectiveTotalBudget(),
                        selectedOption.estimatedTotalCost(),
                        selectedOption.pace() != null ? selectedOption.pace() : prefs.pace(),
                        selectedOption.travelStyle(), PromptBuilder.DETAILED_ITINERARY_PROMPT_VERSION,
                        props.getProvider(), props.getModel(), creditCost
                    );
                    target.setOptionVersion(currentOptionVersion);
                    target = itineraryRepo.saveAndFlush(target);
                }
                entityRef.set(target);
                return target.getId();
            }
        );
        AiItinerary entity = entityRef.get();
        int creditsAfter = reservation.creditsRemaining();
        String itineraryId = entity.getId();

        long startMs = System.currentTimeMillis();
        try {
            String systemPrompt = promptBuilder.buildDetailedItinerarySystemInstructions();
            String groundingBlock = destinationService.buildGroundingPromptBlock(
                resolvedDestination, prefs.interests(), prefs.avoidPlaces(), prefs.budgetPerPersonVnd()
            );
            String userPrompt = promptBuilder.buildDetailedItineraryUserPrompt(
                prefs, selectedOption, resolvedDestination, confirmedConstraints
            ) + groundingBlock;

            LlmCompletionResult llmResult = llmClient.generateJson(systemPrompt, userPrompt);
            ItineraryValidationService.ValidatedItinerary validated = validateWithOneRepair(
                llmResult.rawContent(), systemPrompt, userPrompt, prefs, selectedOption, resolvedDestination
            );

            long latencyMs = System.currentTimeMillis() - startMs;
            String payloadJson = toJson(validated);
            String warningsJson = toJson(validated.warnings());

            entity.markSucceeded(
                validated.title(),
                validated.description(),
                validated.budget().estimatedTotalCost(),
                validated.budget().estimatedCostPerPerson(),
                validated.budget().budgetDifferenceFromOption(),
                payloadJson,
                warningsJson,
                llmResult.inputTokens(),
                llmResult.outputTokens(),
                latencyMs
            );
            itineraryRepo.saveAndFlush(entity);

            return toResponse(entity, creditsAfter, false);
        } catch (BusinessException ex) {
            entity.markFailed(ex.getCode(), System.currentTimeMillis() - startMs);
            itineraryRepo.saveAndFlush(entity);
            usageService.refundCredit(userId, creditCost, itineraryId);
            throw ex;
        } catch (Exception ex) {
            log.warn("AI detailed itinerary generation failed for user {} gen {}: {}", userId, generationId, ex.getMessage());
            entity.markFailed("AI_ITINERARY_INVALID_RESPONSE", System.currentTimeMillis() - startMs);
            itineraryRepo.saveAndFlush(entity);
            usageService.refundCredit(userId, creditCost, itineraryId);
            throw new BusinessException(
                HttpStatus.BAD_GATEWAY,
                "AI_ITINERARY_INVALID_RESPONSE",
                "AI trả về cấu trúc lịch trình chưa hợp lệ. Hệ thống đã hoàn lại " + creditCost + " AI Credit, vui lòng thử lại."
            );
        }
    }

    @Transactional(readOnly = true)
    public AiItineraryResponse getItinerary(Long userId, String itineraryId) {
        AiItinerary entity = itineraryRepo.findByIdAndUserId(itineraryId, userId)
            .orElseThrow(() -> new BusinessException(
                HttpStatus.NOT_FOUND,
                "AI_ITINERARY_NOT_FOUND",
                "Không tìm thấy lịch trình AI hoặc bạn không có quyền truy cập."
            ));
        return toResponse(entity, null, true);
    }

    @Transactional(readOnly = true)
    public List<AiItineraryResponse> listByGeneration(Long userId, String generationId) {
        // Kiểm tra quyền sở hữu generation trước
        generationRepo.findByIdAndUserId(generationId, userId)
            .orElseThrow(() -> new BusinessException(
                HttpStatus.NOT_FOUND,
                "AI_GENERATION_NOT_FOUND",
                "Không tìm thấy phiên phương án AI hoặc bạn không có quyền truy cập."
            ));
        return itineraryRepo.findByUserIdAndGenerationIdAndStatusOrderByCreatedAtDesc(userId, generationId, "SUCCEEDED")
            .stream()
            .map(e -> toResponse(e, null, true))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<AiItineraryResponse> listHistory(Long userId) {
        return itineraryRepo.findTop20ByUserIdAndStatusOrderByCreatedAtDesc(userId, "SUCCEEDED")
            .stream()
            .map(e -> toResponse(e, null, true))
            .toList();
    }

    private ItineraryValidationService.ValidatedItinerary validateWithOneRepair(
        String rawJson,
        String systemPrompt,
        String userPrompt,
        TravelPreferencesRequest prefs,
        TravelOptionDto selectedOption,
        String destination
    ) {
        try {
            return validator.parseAndValidate(rawJson, prefs, selectedOption, destination);
        } catch (IllegalArgumentException firstErr) {
            log.info("AI detailed itinerary JSON failed validation, attempting 1 repair call: {}", firstErr.getMessage());
            String repairPrompt = userPrompt
                + "\n\n[YÊU CẦU SỬA LỖI JSON]: Phản hồi trước đó bị lỗi cấu trúc: \"" + firstErr.getMessage()
                + "\". Hãy trả về ĐÚNG 1 JSON Object thuần hợp lệ theo đúng <output_schema>, đủ số ngày, không trùng giờ, không bọc markdown.";
            LlmCompletionResult repaired = llmClient.generateJson(systemPrompt, repairPrompt);
            return validator.parseAndValidate(repaired.rawContent(), prefs, selectedOption, destination);
        }
    }

    private record StoredOptionsPayload(
        String destination,
        boolean budgetExceeded,
        String budgetWarning,
        List<TravelOptionDto> options
    ) {}

    private TravelPreferencesRequest readPreferences(AiOptionGeneration generation) {
        try {
            return objectMapper.readValue(generation.getPreferencesJson(), TravelPreferencesRequest.class);
        } catch (Exception e) {
            throw new BusinessException(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "AI_PREFS_CORRUPTED",
                "Không thể đọc lại sở thích chuyến đi đã lưu."
            );
        }
    }

    private StoredOptionsPayload readSavedOptions(AiOptionGeneration generation) {
        try {
            return objectMapper.readValue(generation.getResultJson(), StoredOptionsPayload.class);
        } catch (Exception e) {
            throw new BusinessException(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "AI_OPTIONS_CORRUPTED",
                "Không thể đọc lại danh sách phương án đã lưu."
            );
        }
    }

    private List<TravelOptionDto> readCustomOptions(AiOptionGeneration generation) {
        if (generation.getCustomOptionsJson() == null || generation.getCustomOptionsJson().isBlank()) return List.of();
        try {
            List<TravelOptionDto> list = objectMapper.readValue(
                generation.getCustomOptionsJson(),
                new TypeReference<List<TravelOptionDto>>() {}
            );
            return list != null ? list : List.of();
        } catch (Exception e) {
            return List.of();
        }
    }

    private List<String> readOptionConstraints(AiOptionGeneration generation, String optionId) {
        if (generation.getOptionConstraintsJson() == null || generation.getOptionConstraintsJson().isBlank()) return List.of();
        try {
            Map<String, List<String>> map = objectMapper.readValue(
                generation.getOptionConstraintsJson(),
                new TypeReference<Map<String, List<String>>>() {}
            );
            if (map == null) return List.of();
            List<String> list = map.get(optionId);
            return list != null ? list : List.of();
        } catch (Exception e) {
            return List.of();
        }
    }

    private AiItineraryResponse toResponse(AiItinerary entity, Integer creditsRemaining, boolean reused) {
        ItineraryValidationService.ValidatedItinerary payload;
        try {
            payload = objectMapper.readValue(
                entity.getItineraryPayloadJson(),
                ItineraryValidationService.ValidatedItinerary.class
            );
        } catch (Exception e) {
            throw new BusinessException(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "AI_ITINERARY_CORRUPTED",
                "Không thể đọc dữ liệu lịch trình AI đã lưu."
            );
        }

        return new AiItineraryResponse(
            entity.getId(),
            entity.getGenerationId(),
            entity.getSelectedOptionId(),
            entity.getUserId(),
            entity.getTitle(),
            entity.getDescription(),
            entity.getDepartureLocation(),
            entity.getDestination(),
            entity.getStartDate().toString(),
            entity.getEndDate().toString(),
            entity.getDurationDays(),
            entity.getTravelerCount(),
            entity.getCurrency(),
            entity.getPace(),
            entity.getTravelStyle(),
            entity.getRequestedBudgetVnd(),
            entity.getEstimatedTotalCostVnd(),
            entity.getEstimatedCostPerPersonVnd(),
            payload.budget(),
            payload.days(),
            payload.warnings(),
            entity.getStatus(),
            entity.getPromptVersion(),
            entity.getProvider(),
            entity.getModel(),
            entity.getInputTokens(),
            entity.getOutputTokens(),
            entity.getLatencyMs(),
            creditsRemaining,
            reused,
            entity.getVersionNumber(),
            entity.getCreatedAt(),
            entity.getUpdatedAt(),
            entity.getOptionVersion()
        );
    }

    private String toJson(Object obj) {
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (Exception e) {
            throw new IllegalStateException("Cannot serialize itinerary JSON", e);
        }
    }

    private static String normalizeIdempotencyKey(String key) {
        if (key == null || key.isBlank()) return null;
        String clean = key.strip();
        return clean.length() > 80 ? clean.substring(0, 80) : clean;
    }
}
