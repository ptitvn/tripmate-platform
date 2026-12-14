package vn.tripmate.ai.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;
import vn.tripmate.ai.config.AiProperties;
import vn.tripmate.ai.dto.Phase05AiDtos.*;
import vn.tripmate.ai.entity.*;
import vn.tripmate.ai.repository.*;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.trip.Trip;
import vn.tripmate.trip.TripRepository;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service
public class AiPhase05Service {
    private static final Set<String> VALID_FEEDBACK_TYPES = Set.of(
        "HELPFUL", "NOT_HELPFUL", "INACCURATE_PLACE", "BUDGET_ISSUE", "SCHEDULE_DENSE"
    );

    private final UserTravelPreferenceRepository prefRepo;
    private final AiOptionGenerationRepository generationRepo;
    private final AiItineraryRepository itineraryRepo;
    private final AiItineraryProposalRepository proposalRepo;
    private final AiUsageLogRepository usageLogRepo;
    private final AiFeedbackRepository feedbackRepo;
    private final TripRepository tripRepo;
    private final AiUsageService usageService;
    private final AiProperties props;
    private final ObjectMapper objectMapper;

    public AiPhase05Service(
        UserTravelPreferenceRepository prefRepo,
        AiOptionGenerationRepository generationRepo,
        AiItineraryRepository itineraryRepo,
        AiItineraryProposalRepository proposalRepo,
        AiUsageLogRepository usageLogRepo,
        AiFeedbackRepository feedbackRepo,
        TripRepository tripRepo,
        AiUsageService usageService,
        AiProperties props,
        ObjectMapper objectMapper
    ) {
        this.prefRepo = prefRepo;
        this.generationRepo = generationRepo;
        this.itineraryRepo = itineraryRepo;
        this.proposalRepo = proposalRepo;
        this.usageLogRepo = usageLogRepo;
        this.feedbackRepo = feedbackRepo;
        this.tripRepo = tripRepo;
        this.usageService = usageService;
        this.props = props;
        this.objectMapper = objectMapper;
    }

    // ==================== AI-T042: PERSONAL TRAVEL PREFERENCE PROFILE ====================

    @Transactional(readOnly = true)
    public TravelPreferenceProfileDto getTravelPreferences(Long userId) {
        return prefRepo.findById(userId)
            .map(this::toPrefDto)
            .orElseGet(() -> new TravelPreferenceProfileDto(
                false, true, "Cân bằng", "Linh hoạt", List.of(), "Cân bằng",
                "Không có yêu cầu", List.of(), List.of(), "", false, "", "",
                0L, "", "", "", "", null
            ));
    }

    @Transactional
    public TravelPreferenceProfileDto saveTravelPreferences(Long userId, TravelPreferenceUpsertRequest req) {
        UserTravelPreference pref = prefRepo.findById(userId).orElseGet(() -> new UserTravelPreference(userId));
        pref.applyUpdate(
            req.useInPlanner() == null || req.useInPlanner(),
            clean(req.travelStyle()),
            clean(req.personalityStyle()),
            toJsonList(req.interests()),
            clean(req.pace()),
            clean(req.crowdPreference()),
            toJsonList(req.transportModes()),
            toJsonList(req.accommodationTypes()),
            clean(req.favoriteFoods()),
            Boolean.TRUE.equals(req.vegetarian()),
            clean(req.dietaryRestrictions()),
            clean(req.mobilityNeeds()),
            req.usualBudgetVnd() != null ? req.usualBudgetVnd() : 0L,
            clean(req.favoriteActivities()),
            clean(req.avoidActivities()),
            clean(req.favoriteDestinations()),
            clean(req.extraNotes())
        );
        return toPrefDto(prefRepo.saveAndFlush(pref));
    }

    @Transactional
    public void deleteTravelPreferences(Long userId) {
        prefRepo.findById(userId).ifPresent(prefRepo::delete);
    }

    // ==================== AI-T044: UNIFIED AI GENERATION HISTORY ====================

    @Transactional(readOnly = true)
    public List<AiHistoryItemDto> listHistory(Long userId, String typeFilter, String statusFilter, String query) {
        // Map sourceAiItineraryId -> tripId so history links straight to active Trips
        Map<String, Long> tripByAiItin = new HashMap<>();
        for (Trip t : tripRepo.findAllByOwnerIdOrderByIdDesc(userId)) {
            if (t.getSourceAiItineraryId() != null) {
                tripByAiItin.putIfAbsent(t.getSourceAiItineraryId(), t.getId());
            }
        }

        List<AiHistoryItemDto> items = new ArrayList<>();

        // 1. Phase 01 3-Option Generations (exclude soft-deleted display items)
        for (AiOptionGeneration g : generationRepo.findTop10ByUserIdAndStatusOrderByCreatedAtDesc(userId, "SUCCEEDED")) {
            if (g.isDeletedByUser()) continue;
            items.add(new AiHistoryItemDto(
                g.getId(), "OPTIONS",
                "3 phương án du lịch " + g.getDestination(),
                g.getDestination(), g.getStatus(), g.getCreditsCharged(), 3,
                g.getId(), null, null,
                g.getDurationDays() + " ngày • " + g.getTravelerCount() + " người",
                g.getInputTokens(), g.getOutputTokens(), g.getCreatedAt()
            ));
        }

        // 2. Phase 02 Detailed Itineraries
        for (AiItinerary it : itineraryRepo.findTop20ByUserIdAndStatusOrderByCreatedAtDesc(userId, "SUCCEEDED")) {
            items.add(new AiHistoryItemDto(
                it.getId(), "ITINERARY",
                it.getTitle(), it.getDestination(), it.getStatus(), it.getCreditCost(), null,
                it.getGenerationId(), it.getId(), tripByAiItin.get(it.getId()),
                it.getDurationDays() + " ngày • " + it.getTravelerCount() + " người • Phiên bản v" + it.getVersionNumber(),
                it.getInputTokens(), it.getOutputTokens(), it.getCreatedAt()
            ));
        }

        // 3. Phase 03 Customization Proposals
        for (AiItineraryProposal p : proposalRepo.findAll().stream()
            .filter(pr -> userId.equals(pr.getUserId()))
            .sorted(Comparator.comparing(AiItineraryProposal::getCreatedAt).reversed())
            .limit(20)
            .toList()) {
            items.add(new AiHistoryItemDto(
                p.getId(), p.getProposalType(),
                proposalTitle(p.getProposalType(), p.getTargetDayNumber()),
                "", p.getStatus(), p.getCreditCost(), null,
                null, p.getItineraryId(), tripByAiItin.get(p.getItineraryId()),
                p.getUserInstruction() != null ? p.getUserInstruction() : "",
                p.getInputTokens(), p.getOutputTokens(), p.getCreatedAt()
            ));
        }

        String normType = typeFilter == null ? "ALL" : typeFilter.strip().toUpperCase(Locale.ROOT);
        String normStatus = statusFilter == null ? "ALL" : statusFilter.strip().toUpperCase(Locale.ROOT);
        String normQ = query == null ? "" : query.strip().toLowerCase(Locale.ROOT);

        return items.stream()
            .filter(i -> "ALL".equals(normType) || normType.equals(i.operationType()))
            .filter(i -> "ALL".equals(normStatus) || normStatus.equals(i.status()))
            .filter(i -> normQ.isEmpty()
                || (i.title() != null && i.title().toLowerCase(Locale.ROOT).contains(normQ))
                || (i.destination() != null && i.destination().toLowerCase(Locale.ROOT).contains(normQ)))
            .sorted(Comparator.comparing(AiHistoryItemDto::createdAt).reversed())
            .toList();
    }

    /**
     * Xóa lịch sử hiển thị an toàn (soft-hide): KHÔNG xóa chuyến đi thực tế và KHÔNG xóa Credit Ledger đối soát.
     */
    @Transactional
    public void deleteHistoryItem(Long userId, String generationId) {
        AiOptionGeneration gen = generationRepo.findByIdAndUserId(generationId, userId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "AI_HISTORY_NOT_FOUND", "Không tìm thấy bản ghi lịch sử AI."));
        gen.markDeletedByUser();
        generationRepo.save(gen);
    }

    // ==================== AI-T046: SERVICE PLANS (MVP PREVIEW, NO PAYMENT GATEWAY) ====================

    public List<ServicePlanDto> getServicePlans(Long userId) {
        String current = usageService.getWallet(userId).planCode();
        return List.of(
            new ServicePlanDto(
                "FREE", "Gói Miễn Phí (Dùng thử)", "Hiện tại",
                props.getDefaultCredits(), props.getDailyRequestLimit(), 14,
                "FREE".equalsIgnoreCase(current), false,
                List.of(
                    props.getDefaultCredits() + " AI Credits dùng thử (cấp 1 lần cho mỗi tài khoản)",
                    "Tối đa " + props.getDailyRequestLimit() + " lượt gọi AI / 24 giờ",
                    "Chỉnh sửa thủ công, lưu Trip, cộng tác & xem lại hoàn toàn miễn phí (0 Credit)"
                ),
                "Gói dùng thử mặc định (cấu hình MVP)."
            ),
            new ServicePlanDto(
                "TRIP_PASS", "Trip Pass (Dự kiến)", "Sắp ra mắt",
                30, 30, 21,
                "TRIP_PASS".equalsIgnoreCase(current), false,
                List.of(
                    "30 AI Credits cho 1 mùa du lịch",
                    "Tối đa 30 lượt gọi AI / 24 giờ",
                    "Hỗ trợ lịch trình dài tới 21 ngày"
                ),
                "Chưa mở cổng thanh toán trong Phase 05 (chỉ hiển thị thông tin cấu hình dự kiến)."
            ),
            new ServicePlanDto(
                "PREMIUM", "Premium (Dự kiến)", "Sắp ra mắt",
                120, 60, 31,
                "PREMIUM".equalsIgnoreCase(current), false,
                List.of(
                    "120 AI Credits dùng cho nhiều chuyến đi",
                    "Ưu tiên tốc độ & hạn mức cao hơn",
                    "Đầy đủ công cụ tối ưu lịch trình AI"
                ),
                "Chưa mở cổng thanh toán trong Phase 05 (không thu phí hoặc gia hạn tự động)."
            )
        );
    }

    // ==================== AI-T047: TOKEN USAGE & ADMIN MONITORING ====================

    @Transactional(readOnly = true)
    public UserUsageSummaryDto getMyUsageSummary(Long userId) {
        List<AiOptionGeneration> gens = generationRepo.findTop10ByUserIdAndStatusOrderByCreatedAtDesc(userId, "SUCCEEDED");
        List<AiItinerary> itins = itineraryRepo.findTop20ByUserIdAndStatusOrderByCreatedAtDesc(userId, "SUCCEEDED");
        List<AiUsageLog> logs = usageLogRepo.findTop50ByUserIdOrderByCreatedAtDesc(userId);

        long totalReq = gens.size() + itins.size() + logs.size();
        long ok = gens.size() + itins.size() + logs.stream().filter(l -> "SUCCEEDED".equals(l.getStatus())).count();
        long fail = logs.stream().filter(l -> !"SUCCEEDED".equals(l.getStatus())).count();
        long inTok = 0L;
        long outTok = 0L;
        BigDecimal estCost = BigDecimal.ZERO;
        boolean hasAnyCost = false;

        Map<String, Long> byOp = new LinkedHashMap<>();
        byOp.put("OPTIONS", (long) gens.size());
        byOp.put("ITINERARY", (long) itins.size());

        for (AiOptionGeneration g : gens) {
            if (g.getInputTokens() != null) inTok += g.getInputTokens();
            if (g.getOutputTokens() != null) outTok += g.getOutputTokens();
            BigDecimal c = AiUsageService.estimateModelCostUsd(g.getModel(), g.getInputTokens(), g.getOutputTokens());
            if (c != null) { estCost = estCost.add(c); hasAnyCost = true; }
        }
        for (AiItinerary it : itins) {
            if (it.getInputTokens() != null) inTok += it.getInputTokens();
            if (it.getOutputTokens() != null) outTok += it.getOutputTokens();
            BigDecimal c = AiUsageService.estimateModelCostUsd(it.getModel(), it.getInputTokens(), it.getOutputTokens());
            if (c != null) { estCost = estCost.add(c); hasAnyCost = true; }
        }
        for (AiUsageLog l : logs) {
            byOp.merge(l.getOperationType(), 1L, Long::sum);
            if (l.getInputTokens() != null) inTok += l.getInputTokens();
            if (l.getOutputTokens() != null) outTok += l.getOutputTokens();
            if (l.getEstimatedCostUsd() != null) { estCost = estCost.add(l.getEstimatedCostUsd()); hasAnyCost = true; }
        }

        return new UserUsageSummaryDto(
            totalReq, ok, fail, inTok, outTok, inTok + outTok,
            hasAnyCost ? estCost.setScale(6, RoundingMode.HALF_UP) : null,
            hasAnyCost
                ? "Chi phí ước tính tham khảo theo bảng giá công khai của model (không phải hóa đơn chính thức từ Provider)."
                : "Chưa có dữ liệu token hoặc bảng giá cho model hiện tại.",
            byOp
        );
    }

    @Transactional(readOnly = true)
    public AdminAiMonitoringDto getAdminMonitoringSummary() {
        List<AiOptionGeneration> gens = generationRepo.findAll();
        List<AiItinerary> itins = itineraryRepo.findAll();
        List<AiItineraryProposal> propsList = proposalRepo.findAll();

        long total = gens.size() + itins.size() + propsList.size();
        long ok = gens.stream().filter(g -> "SUCCEEDED".equals(g.getStatus())).count()
            + itins.stream().filter(i -> "SUCCEEDED".equals(i.getStatus())).count()
            + propsList.stream().filter(p -> "SUCCEEDED".equals(p.getStatus()) || "APPLIED".equals(p.getStatus())).count();
        long fail = total - ok;

        long inTok = 0L;
        long outTok = 0L;
        long durSum = 0L;
        long durCount = 0L;
        BigDecimal costSum = BigDecimal.ZERO;
        boolean hasCost = false;
        Map<String, Long> byOp = new LinkedHashMap<>();
        Map<String, Long> byModel = new LinkedHashMap<>();

        for (AiOptionGeneration g : gens) {
            byOp.merge("OPTIONS", 1L, Long::sum);
            byModel.merge(g.getModel(), 1L, Long::sum);
            if (g.getInputTokens() != null) inTok += g.getInputTokens();
            if (g.getOutputTokens() != null) outTok += g.getOutputTokens();
            if (g.getLatencyMs() != null) { durSum += g.getLatencyMs(); durCount++; }
            BigDecimal c = AiUsageService.estimateModelCostUsd(g.getModel(), g.getInputTokens(), g.getOutputTokens());
            if (c != null) { costSum = costSum.add(c); hasCost = true; }
        }
        for (AiItinerary it : itins) {
            byOp.merge("ITINERARY", 1L, Long::sum);
            byModel.merge(it.getModel(), 1L, Long::sum);
            if (it.getInputTokens() != null) inTok += it.getInputTokens();
            if (it.getOutputTokens() != null) outTok += it.getOutputTokens();
            if (it.getLatencyMs() != null) { durSum += it.getLatencyMs(); durCount++; }
            BigDecimal c = AiUsageService.estimateModelCostUsd(it.getModel(), it.getInputTokens(), it.getOutputTokens());
            if (c != null) { costSum = costSum.add(c); hasCost = true; }
        }
        for (AiItineraryProposal p : propsList) {
            byOp.merge(p.getProposalType(), 1L, Long::sum);
            byModel.merge(p.getModel(), 1L, Long::sum);
            if (p.getInputTokens() != null) inTok += p.getInputTokens();
            if (p.getOutputTokens() != null) outTok += p.getOutputTokens();
            if (p.getLatencyMs() != null) { durSum += p.getLatencyMs(); durCount++; }
            BigDecimal c = AiUsageService.estimateModelCostUsd(p.getModel(), p.getInputTokens(), p.getOutputTokens());
            if (c != null) { costSum = costSum.add(c); hasCost = true; }
        }

        double errRate = total > 0 ? Math.round((fail * 10000.0) / total) / 100.0 : 0.0;
        long avgDur = durCount > 0 ? Math.round((double) durSum / durCount) : 0L;

        return new AdminAiMonitoringDto(
            total, ok, fail, errRate, inTok, outTok, inTok + outTok, avgDur,
            hasCost ? costSum.setScale(6, RoundingMode.HALF_UP) : null,
            byOp, byModel,
            "Chi phí ước tính chỉ mang tính tham khảo kỹ thuật (không thay thế hóa đơn Provider)."
        );
    }

    // ==================== AI-T049: AI FEEDBACK ====================

    @Transactional
    public AiFeedbackDto submitFeedback(Long userId, AiFeedbackRequest req) {
        String type = req.feedbackType().strip().toUpperCase(Locale.ROOT);
        if (!VALID_FEEDBACK_TYPES.contains(type)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_FEEDBACK_TYPE", "Loại phản hồi không hợp lệ.");
        }
        if ((req.generationId() == null || req.generationId().isBlank()) && (req.itineraryId() == null || req.itineraryId().isBlank())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "MISSING_FEEDBACK_TARGET", "Cần chỉ định kết quả AI cần đánh giá.");
        }
        // Ownership check: user can only submit feedback for their own generation/itinerary
        if (req.generationId() != null && !req.generationId().isBlank()) {
            generationRepo.findByIdAndUserId(req.generationId().strip(), userId)
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "AI_GENERATION_NOT_FOUND", "Không tìm thấy kết quả AI thuộc tài khoản của bạn."));
        }
        if (req.itineraryId() != null && !req.itineraryId().isBlank()) {
            itineraryRepo.findByIdAndUserId(req.itineraryId().strip(), userId)
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "AI_ITINERARY_NOT_FOUND", "Không tìm thấy lịch trình AI thuộc tài khoản của bạn."));
        }

        AiFeedback saved = feedbackRepo.save(new AiFeedback(
            UUID.randomUUID().toString(),
            userId,
            clean(req.generationId()),
            clean(req.itineraryId()),
            type,
            req.rating(),
            clean(req.reason()),
            clean(req.comment())
        ));
        return toFeedbackDto(saved);
    }

    @Transactional(readOnly = true)
    public List<AiFeedbackDto> listMyFeedback(Long userId) {
        return feedbackRepo.findTop30ByUserIdOrderByCreatedAtDesc(userId).stream()
            .map(this::toFeedbackDto)
            .toList();
    }

    // ==================== HELPERS ====================

    private TravelPreferenceProfileDto toPrefDto(UserTravelPreference p) {
        return new TravelPreferenceProfileDto(
            true, p.isUseInPlanner(), p.getTravelStyle(), p.getPersonalityStyle(),
            fromJsonList(p.getInterestsJson()), p.getPace(), p.getCrowdPreference(),
            fromJsonList(p.getTransportModesJson()), fromJsonList(p.getAccommodationTypesJson()),
            p.getFavoriteFoods(), p.isVegetarian(), p.getDietaryRestrictions(), p.getMobilityNeeds(),
            p.getUsualBudgetVnd(), p.getFavoriteActivities(), p.getAvoidActivities(),
            p.getFavoriteDestinations(), p.getExtraNotes(), p.getUpdatedAt()
        );
    }

    private AiFeedbackDto toFeedbackDto(AiFeedback f) {
        return new AiFeedbackDto(
            f.getId(), f.getGenerationId(), f.getItineraryId(),
            f.getFeedbackType(), f.getRating(), f.getReason(), f.getComment(), f.getCreatedAt()
        );
    }

    private static String proposalTitle(String type, Integer dayNum) {
        return switch (type) {
            case "ACTIVITY_REPLACEMENT" -> "AI đề xuất thay thế hoạt động" + (dayNum != null ? " (Ngày " + dayNum + ")" : "");
            case "DAY_REGENERATION" -> "AI tạo lại lịch trình Ngày " + (dayNum != null ? dayNum : "");
            case "AI_ADJUSTMENT" -> "AI điều chỉnh ngôn ngữ tự nhiên" + (dayNum != null ? " (Ngày " + dayNum + ")" : "");
            default -> "Tùy chỉnh AI";
        };
    }

    private String toJsonList(List<String> list) {
        try {
            return objectMapper.writeValueAsString(list == null ? List.of() : list);
        } catch (Exception e) {
            return "[]";
        }
    }

    private List<String> fromJsonList(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            return Arrays.asList(objectMapper.readValue(json, String[].class));
        } catch (Exception e) {
            return List.of();
        }
    }

    private static String clean(String s) {
        return s == null ? null : s.strip();
    }
}
