package vn.tripmate.ai.action;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;
import vn.tripmate.ai.action.AiActionDtos.*;
import vn.tripmate.ai.dto.GlobalAiAssistantDtos.NavActionDto;
import vn.tripmate.ai.dto.GlobalAiAssistantDtos.TripChoiceDto;
import vn.tripmate.ai.entity.AiActionProposal;
import vn.tripmate.ai.repository.AiActionProposalRepository;
import vn.tripmate.ai.service.AiAssistantDataToolService;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.exception.ResourceNotFoundException;
import vn.tripmate.finance.dto.Phase06bFinanceDtos.BudgetSummaryDto;
import vn.tripmate.finance.service.TripFinanceService;
import vn.tripmate.trip.dto.Phase04TripDtos.*;
import vn.tripmate.trip.service.TripAuthorizationService;
import vn.tripmate.trip.service.TripManagementService;
import vn.tripmate.utilities.dto.Phase06cDtos.ChecklistBoardDto;
import vn.tripmate.utilities.dto.Phase06cDtos.ChecklistItemCreateRequest;
import vn.tripmate.utilities.dto.Phase06cDtos.ChecklistItemFullDto;
import vn.tripmate.utilities.service.TripUtilitiesService;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Phase 12 AI Action Service:
 * - Quản lý toàn bộ vòng đời Action Proposal: Đề xuất -> Tinh chỉnh nhiều lượt -> Xác nhận -> Thực thi -> Hoàn tác / Hủy.
 * - Kiểm tra quyền OWNER/EDITOR ở CẢ bước đề xuất và bước xác nhận.
 * - 0 Gemini call khi xác nhận, hủy hoặc hoàn tác.
 * - Chống gửi lặp bằng idempotencyKey, kiểm tra hết hạn (expiresAt) và kiểm tra xung đột phiên bản (sourceVersion).
 */
@Service
public class AiActionService {
    private static final Duration PROPOSAL_TTL = Duration.ofMinutes(15);
    private static final Pattern DAY_NUM_PAT = Pattern.compile("(?:ngay\\s*(?:thu)?|day)\\s*(\\d{1,2})");
    private static final Pattern HOUR_PAT = Pattern.compile("(\\d{1,2})\\s*(?:h|:|gio)(?:\\s*(\\d{1,2}))?");
    private static final Pattern SHIFT_LATER_PAT = Pattern.compile("(?:muon hon|lui|tre hon|them)\\s*(\\d{1,2})\\s*(?:tieng|gio|h)");
    private static final Pattern SHIFT_EARLIER_PAT = Pattern.compile("(?:som hon|truoc)\\s*(\\d{1,2})\\s*(?:tieng|gio|h)");

    private final AiActionProposalRepository proposalRepo;
    private final AiToolRegistry toolRegistry;
    private final AiActionValidator validator;
    private final AiAssistantDataToolService dataToolService;
    private final TripAuthorizationService authService;
    private final TripManagementService tripManagementService;
    private final TripFinanceService tripFinanceService;
    private final TripUtilitiesService tripUtilitiesService;
    private final ObjectMapper objectMapper;
    private final Clock clock;

    @Autowired
    public AiActionService(
        AiActionProposalRepository proposalRepo,
        AiToolRegistry toolRegistry,
        AiActionValidator validator,
        AiAssistantDataToolService dataToolService,
        TripAuthorizationService authService,
        TripManagementService tripManagementService,
        TripFinanceService tripFinanceService,
        TripUtilitiesService tripUtilitiesService,
        ObjectMapper objectMapper
    ) {
        this(
            proposalRepo, toolRegistry, validator, dataToolService, authService,
            tripManagementService, tripFinanceService, tripUtilitiesService, objectMapper, Clock.systemUTC()
        );
    }

    AiActionService(
        AiActionProposalRepository proposalRepo,
        AiToolRegistry toolRegistry,
        AiActionValidator validator,
        AiAssistantDataToolService dataToolService,
        TripAuthorizationService authService,
        TripManagementService tripManagementService,
        TripFinanceService tripFinanceService,
        TripUtilitiesService tripUtilitiesService,
        ObjectMapper objectMapper,
        Clock clock
    ) {
        this.proposalRepo = proposalRepo;
        this.toolRegistry = toolRegistry;
        this.validator = validator;
        this.dataToolService = dataToolService;
        this.authService = authService;
        this.tripManagementService = tripManagementService;
        this.tripFinanceService = tripFinanceService;
        this.tripUtilitiesService = tripUtilitiesService;
        this.objectMapper = objectMapper;
        this.clock = clock;
    }

    public record ActionTurnOutcome(
        boolean handled,
        String reply,
        ActionProposalDto proposal,
        List<NavActionDto> navActions,
        List<String> suggestions,
        List<TripChoiceDto> tripChoices
    ) {
        public static ActionTurnOutcome notAction() {
            return new ActionTurnOutcome(false, null, null, List.of(), List.of(), List.of());
        }
    }

    /**
     * Phân tích yêu cầu thao tác (Thêm checklist / Thêm hoạt động / Chỉnh đề xuất nhiều lượt).
     * Phân biệt rõ câu hỏi tư vấn ("Có nên mang áo mưa không?") vs lệnh thao tác ("Thêm áo mưa vào checklist").
     */
    @Transactional
    public ActionTurnOutcome tryHandleActionIntent(
        Long userId,
        String conversationId,
        String scopeType,
        String scopeId,
        Integer activeDayNumber,
        String rawMessage
    ) {
        String norm = AiActionValidator.normalize(rawMessage);

        // 1. Cấm các thao tác ngoài phạm vi (nhưng nếu câu ghép có vế hợp lệ như "Thêm áo mưa vào checklist và thanh toán phòng" thì giữ lại phần hợp lệ!)
        String[] compoundClauses = splitCompoundClauses(rawMessage);
        if (compoundClauses.length == 1 && isForbiddenActionCommand(norm)) {
            return new ActionTurnOutcome(
                true,
                "Trợ lý AI hiện không thực hiện các thao tác thanh toán, chuyển tiền, đặt phòng tự động, xóa chuyến đi/tài khoản hoặc thay đổi quyền thành viên. "
                    + "Bạn vui lòng thực hiện trực tiếp trong giao diện quản lý để đảm bảo an toàn.",
                null,
                List.of(new NavActionDto("Mở Chuyến đi của tôi", "/app/trips")),
                List.of("Còn bao nhiêu tiền?", "Thêm áo mưa vào checklist"),
                List.of()
            );
        }

        // 2. Phân biệt câu hỏi tư vấn vs lệnh thao tác (ví dụ "Có nên mang áo mưa không?" -> KHÔNG tạo proposal!)
        if (compoundClauses.length == 1 && isAdvisoryQuestionOnly(norm)) {
            return ActionTurnOutcome.notAction();
        }

        // 3. Kiểm tra nếu đang có đề xuất PENDING trong hội thoại:
        //    - Cho phép hủy nhanh ("bỏ yêu cầu", "hủy đề xuất")
        //    - Cho phép nối nhiều lượt ("15 giờ", "muộn hơn 1 tiếng", "buổi chiều", ...)
        List<AiActionProposal> pendingList = proposalRepo
            .findByUserIdAndConversationIdAndStatusOrderByCreatedAtDesc(userId, conversationId, "PENDING");
        AiActionProposal activePending = pendingList.isEmpty() ? null : pendingList.getFirst();
        if (activePending != null && isCancelPendingCommand(norm)) {
            activePending.markCancelled(clock.instant());
            proposalRepo.saveAndFlush(activePending);
            return new ActionTurnOutcome(
                true,
                "Đã bỏ yêu cầu đang chờ (\"" + activePending.getTitle() + "\"). Không có dữ liệu nào bị thay đổi.",
                null,
                List.of(),
                List.of("Thêm áo mưa vào checklist", "Còn bao nhiêu tiền?"),
                List.of()
            );
        }
        if (activePending != null && isRefinementForPending(norm, activePending)) {
            return refinePendingProposal(userId, activePending, rawMessage, norm);
        }

        // 3b. Phase 15 — Xử lý câu ghép nhiều yêu cầu (VD: "Thêm áo mưa vào checklist và thêm Hồ Xuân Hương vào chiều ngày 2"
        //     hoặc "Thêm áo mưa vào checklist và thanh toán tiền phòng").
        if (compoundClauses.length > 1) {
            return handleCompoundClauses(userId, conversationId, scopeId, activeDayNumber, compoundClauses);
        }

        // 4. Kiểm tra lệnh thêm Checklist hoặc thêm Hoạt động
        boolean isChecklistAdd = isAddChecklistCommand(norm);
        boolean isActivityAdd = !isChecklistAdd && isAddActivityCommand(norm);

        if (!isChecklistAdd && !isActivityAdd) {
            return ActionTurnOutcome.notAction();
        }

        // 5. Xác định chuyến đi hợp lệ
        Long tripId = resolveTripId(userId, scopeId, norm);
        if (tripId == null) {
            List<TripChoiceDto> trips = dataToolService.listAccessibleTrips(userId);
            if (trips.isEmpty()) {
                return new ActionTurnOutcome(
                    true,
                    "Bạn chưa có chuyến đi nào để thêm dữ liệu. Hãy tạo chuyến đi mới trước nhé.",
                    null,
                    List.of(new NavActionDto("Tạo chuyến đi", "/app/trips")),
                    List.of(),
                    List.of()
                );
            }
            return new ActionTurnOutcome(
                true,
                "Bạn muốn thực hiện thao tác này cho chuyến đi nào? Hãy chọn một chuyến đi bên dưới:",
                null,
                List.of(new NavActionDto("Xem Chuyến đi của tôi", "/app/trips")),
                trips.stream().limit(3).map(t -> t.title() + ": " + rawMessage.trim()).toList(),
                trips
            );
        }

        // 6. Kiểm tra quyền CHỈNH SỬA (OWNER / EDITOR) ngay ở bước đề xuất!
        try {
            authService.requireEdit(userId, tripId);
        } catch (BusinessException ex) {
            return new ActionTurnOutcome(
                true,
                "Tài khoản của bạn hiện chỉ có quyền xem (hoặc không có quyền chỉnh sửa) trên chuyến đi này nên không thể tạo đề xuất thêm dữ liệu.",
                null,
                List.of(new NavActionDto("Mở Chuyến đi", "/app/trips/" + tripId)),
                List.of("Còn bao nhiêu tiền?", "Checklist còn thiếu gì?"),
                List.of()
            );
        }

        // 7. Xử lý từng loại công cụ
        if (isChecklistAdd) {
            return buildChecklistProposal(userId, conversationId, tripId, rawMessage, norm);
        }
        return buildActivityProposal(userId, conversationId, tripId, activeDayNumber, rawMessage, norm);
    }

    private ActionTurnOutcome buildChecklistProposal(
        Long userId,
        String conversationId,
        Long tripId,
        String rawMessage,
        String norm
    ) {
        TripItineraryViewDto itinerary = tripManagementService.getTripItinerary(userId, tripId);
        ChecklistBoardDto board = tripUtilitiesService.getChecklist(userId, tripId, null, null, null, null);

        List<String> extracted = extractChecklistItems(rawMessage);
        if (extracted.isEmpty()) {
            return new ActionTurnOutcome(
                true,
                "Bạn muốn thêm những món đồ cụ thể nào vào checklist chuyến \"" + itinerary.trip().title() + "\"? (Ví dụ: \"Thêm áo mưa, kem chống nắng và kính râm\")",
                null,
                List.of(),
                List.of("Thêm áo mưa vào checklist", "Thêm kem chống nắng và kính râm vào checklist"),
                List.of()
            );
        }

        AiActionValidator.ValidatedChecklistResult validated = validator.validateChecklistProposal(board, extracted);
        if (validated.items().isEmpty()) {
            return new ActionTurnOutcome(
                true,
                "Mình chưa tách được tên món đồ hợp lệ. Bạn hãy nhập rõ tên món muốn thêm nhé.",
                null,
                List.of(),
                List.of("Thêm áo mưa vào checklist"),
                List.of()
            );
        }

        supersedePendingInConversation(userId, conversationId);

        Instant now = clock.instant();
        String proposalId = UUID.randomUUID().toString();
        String title = validated.items().size() == 1
            ? "Thêm \"" + validated.items().getFirst().title() + "\" vào Checklist"
            : "Thêm " + validated.items().size() + " mục vào Checklist";

        AiActionProposal entity = new AiActionProposal(
            proposalId, userId, conversationId, tripId,
            AiActionDtos.TOOL_ADD_CHECKLIST,
            title,
            "Chuyến đi: " + itinerary.trip().title(),
            toJson(validated.items()),
            toJson(validated.warnings()),
            itinerary.trip().version(),
            now,
            now.plus(PROPOSAL_TTL)
        );
        proposalRepo.saveAndFlush(entity);

        ActionProposalDto dto = toDto(entity, itinerary.trip().title(), validated.items(), null, validated.warnings());
        long newCount = validated.items().stream().filter(i -> !i.duplicate()).count();
        String reply = newCount == 0
            ? "Các món đồ bạn nêu đều đã có sẵn trong checklist chuyến \"" + itinerary.trip().title() + "\". Bạn có thể kiểm tra lại bản xem trước bên dưới hoặc hủy bỏ."
            : "Mình đã chuẩn bị bản xem trước thêm " + validated.items().size() + " mục vào checklist chuyến \""
                + itinerary.trip().title() + "\". Bạn có thể bỏ chọn từng món rồi bấm **Xác nhận** để lưu.";

        return new ActionTurnOutcome(
            true,
            reply,
            dto,
            List.of(new NavActionDto("Xem Checklist", "/app/checklist?tripId=" + tripId)),
            List.of(),
            List.of()
        );
    }

    private ActionTurnOutcome buildActivityProposal(
        Long userId,
        String conversationId,
        Long tripId,
        Integer activeDayNumber,
        String rawMessage,
        String norm
    ) {
        TripItineraryViewDto itinerary = tripManagementService.getTripItinerary(userId, tripId);
        BudgetSummaryDto budget = tripFinanceService.getBudgetSummary(userId, tripId);

        int dayNumber = extractDayNumber(norm, activeDayNumber != null ? activeDayNumber : 1);
        dayNumber = Math.max(1, Math.min(dayNumber, Math.max(1, itinerary.trip().durationDays())));
        int finalDay = dayNumber;
        TripDayViewDto dayView = itinerary.days().stream()
            .filter(d -> d.dayNumber() == finalDay)
            .findFirst()
            .orElse(null);

        String activityTitle = extractActivityTitle(rawMessage);
        LocalTime explicitStart = extractExplicitStartTime(norm);
        String period = extractPeriod(norm);

        // Nếu người dùng yêu cầu thêm hoạt động cụ thể nhưng chưa nói rõ buổi/giờ (và không phải tìm giờ trống) -> hỏi 1 câu ngắn!
        boolean asksFreeSlot = norm.contains("khung gio trong") || norm.contains("gio trong") || norm.contains("sau bua trua");
        if (explicitStart == null && period == null && !asksFreeSlot) {
            return new ActionTurnOutcome(
                true,
                "Bạn muốn xếp \"" + activityTitle + "\" vào buổi sáng, buổi chiều hay buổi tối của Ngày " + dayNumber + "?",
                null,
                List.of(),
                List.of(
                    "Thêm " + activityTitle + " vào buổi chiều ngày " + dayNumber + " lúc 15:00",
                    "Thêm " + activityTitle + " vào buổi sáng ngày " + dayNumber + " lúc 09:00"
                ),
                List.of()
            );
        }

        LocalTime start;
        LocalTime end;
        if (explicitStart != null) {
            start = explicitStart;
            end = start.plusMinutes(90);
        } else {
            String prefPeriod = norm.contains("sau bua trua") ? "after_lunch" : (period != null ? period : "afternoon");
            LocalTime[] slot = validator.findBestFreeSlot(dayView, prefPeriod, 90);
            start = slot[0];
            end = slot[1];
        }

        AiActionValidator.ValidatedActivityResult validated = validator.validateActivityProposal(
            itinerary, budget, dayNumber,
            AiActionValidator.formatTime(start), AiActionValidator.formatTime(end),
            activityTitle, activityTitle, null, 0L,
            "Đề xuất qua Trợ lý AI (ước tính tham khảo)"
        );

        supersedePendingInConversation(userId, conversationId);

        Instant now = clock.instant();
        String proposalId = UUID.randomUUID().toString();
        AiActionProposal entity = new AiActionProposal(
            proposalId, userId, conversationId, tripId,
            AiActionDtos.TOOL_ADD_ACTIVITY,
            "Thêm \"" + validated.activity().title() + "\" (Ngày " + validated.activity().dayNumber() + ")",
            validated.activity().startTime() + "–" + validated.activity().endTime() + " · " + itinerary.trip().title(),
            toJson(validated.activity()),
            toJson(validated.warnings()),
            itinerary.trip().version(),
            now,
            now.plus(PROPOSAL_TTL)
        );
        proposalRepo.saveAndFlush(entity);

        ActionProposalDto dto = toDto(entity, itinerary.trip().title(), null, validated.activity(), validated.warnings());
        String reply = validated.activity().lockedConflict()
            ? "Mình đã tạo bản xem trước cho Ngày " + validated.activity().dayNumber() + " (" + validated.activity().startTime()
                + "–" + validated.activity().endTime() + "), nhưng khung giờ này đang trùng với một **hoạt động đã khóa**. Bạn hãy nhắn giờ khác (ví dụ: \"Muộn hơn 1 tiếng đi\") trước khi xác nhận."
            : "Mình đề xuất thêm \"" + validated.activity().title() + "\" vào **Ngày " + validated.activity().dayNumber()
                + "** khung giờ **" + validated.activity().startTime() + "–" + validated.activity().endTime()
                + "**. Bạn xem trước bên dưới rồi bấm **Xác nhận** hoặc nhắn để chỉnh giờ nhé.";

        return new ActionTurnOutcome(
            true,
            reply,
            dto,
            List.of(new NavActionDto("Xem lịch trình", "/app/trips/" + tripId)),
            List.of("Muộn hơn 1 tiếng đi", "Sớm hơn 1 tiếng đi"),
            List.of()
        );
    }

    private ActionTurnOutcome refinePendingProposal(
        Long userId,
        AiActionProposal oldProp,
        String rawMessage,
        String norm
    ) {
        if (!AiActionDtos.TOOL_ADD_ACTIVITY.equals(oldProp.getActionType())) {
            return ActionTurnOutcome.notAction();
        }
        try {
            authService.requireEdit(userId, oldProp.getTripId());
        } catch (BusinessException ex) {
            oldProp.markFailed(clock.instant());
            proposalRepo.save(oldProp);
            return new ActionTurnOutcome(true, "Bạn không còn quyền chỉnh sửa chuyến đi này.", null, List.of(), List.of(), List.of());
        }

        ActivityProposalPayloadDto prev = fromJson(oldProp.getPayloadJson(), ActivityProposalPayloadDto.class);
        if (prev == null) return ActionTurnOutcome.notAction();

        TripItineraryViewDto itinerary = tripManagementService.getTripItinerary(userId, oldProp.getTripId());
        BudgetSummaryDto budget = tripFinanceService.getBudgetSummary(userId, oldProp.getTripId());

        int newDay = extractDayNumber(norm, prev.dayNumber());
        LocalTime prevStart = AiActionValidator.parseTimeOrNull(prev.startTime());
        if (prevStart == null) prevStart = LocalTime.of(15, 0);
        LocalTime newStart = prevStart;

        Matcher later = SHIFT_LATER_PAT.matcher(norm);
        Matcher earlier = SHIFT_EARLIER_PAT.matcher(norm);
        LocalTime explicit = extractExplicitStartTime(norm);

        if (later.find()) {
            int hrs = Integer.parseInt(later.group(1));
            newStart = prevStart.plusHours(Math.min(hrs, 6));
        } else if (earlier.find()) {
            int hrs = Integer.parseInt(earlier.group(1));
            newStart = prevStart.minusHours(Math.min(hrs, 6));
        } else if (explicit != null) {
            newStart = explicit;
        }
        LocalTime newEnd = newStart.plusMinutes(90);

        AiActionValidator.ValidatedActivityResult validated = validator.validateActivityProposal(
            itinerary, budget, newDay,
            AiActionValidator.formatTime(newStart), AiActionValidator.formatTime(newEnd),
            prev.title(), prev.placeName(), prev.category(), prev.estimatedCostVnd(), prev.notes()
        );

        Instant now = clock.instant();
        oldProp.markSuperseded(now);
        proposalRepo.saveAndFlush(oldProp);

        String newId = UUID.randomUUID().toString();
        AiActionProposal next = new AiActionProposal(
            newId, userId, oldProp.getConversationId(), oldProp.getTripId(),
            AiActionDtos.TOOL_ADD_ACTIVITY,
            "Thêm \"" + validated.activity().title() + "\" (Ngày " + validated.activity().dayNumber() + ")",
            validated.activity().startTime() + "–" + validated.activity().endTime() + " · " + itinerary.trip().title(),
            toJson(validated.activity()),
            toJson(validated.warnings()),
            itinerary.trip().version(),
            now,
            now.plus(PROPOSAL_TTL)
        );
        proposalRepo.saveAndFlush(next);

        ActionProposalDto dto = toDto(next, itinerary.trip().title(), null, validated.activity(), validated.warnings());
        return new ActionTurnOutcome(
            true,
            "Đã điều chỉnh đề xuất thành **Ngày " + validated.activity().dayNumber() + "**, khung giờ **"
                + validated.activity().startTime() + "–" + validated.activity().endTime()
                + "** (bản đề xuất trước đã được thay thế). Bấm **Xác nhận** khi bạn ưng ý nhé.",
            dto,
            List.of(new NavActionDto("Xem lịch trình", "/app/trips/" + oldProp.getTripId())),
            List.of("Muộn hơn 1 tiếng đi"),
            List.of()
        );
    }

    /**
     * Xác nhận và thực thi đề xuất trong transaction (0 Gemini call, 0 Credit).
     */
    @Transactional
    public ExecuteActionResponseDto confirmProposal(Long userId, String proposalId, ConfirmActionRequest req) {
        String idemKey = req.idempotencyKey().strip();
        Instant now = clock.instant();

        // 1. Idempotency replay check (double-click / retry after network drop -> NEVER creates duplicate!)
        Optional<AiActionProposal> byIdem = proposalRepo.findByUserIdAndIdempotencyKey(userId, idemKey);
        if (byIdem.isPresent() && "EXECUTED".equals(byIdem.get().getStatus())) {
            AiActionProposal done = byIdem.get();
            List<Long> ids = readLongList(done.getExecutedResultJson());
            return new ExecuteActionResponseDto(
                done.getId(), done.getTripId(), done.getActionType(), done.getStatus(),
                "Thao tác này đã được thực hiện trước đó (không tạo trùng dữ liệu).",
                ids.size(), ids,
                AiActionDtos.TOOL_ADD_CHECKLIST.equals(done.getActionType()) ? "/app/checklist?tripId=" + done.getTripId() : "/app/trips/" + done.getTripId(),
                true, true
            );
        }

        AiActionProposal prop = proposalRepo.findByIdAndUserId(proposalId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đề xuất hoặc bạn không có quyền xác nhận."));

        if ("EXECUTED".equals(prop.getStatus())) {
            List<Long> ids = readLongList(prop.getExecutedResultJson());
            return new ExecuteActionResponseDto(
                prop.getId(), prop.getTripId(), prop.getActionType(), prop.getStatus(),
                "Đề xuất này đã được xác nhận trước đó.",
                ids.size(), ids,
                AiActionDtos.TOOL_ADD_CHECKLIST.equals(prop.getActionType()) ? "/app/checklist?tripId=" + prop.getTripId() : "/app/trips/" + prop.getTripId(),
                true, true
            );
        }

        if (!"PENDING".equals(prop.getStatus())) {
            throw new BusinessException(HttpStatus.CONFLICT, "PROPOSAL_NOT_PENDING", "Đề xuất này đã bị hủy, thay thế hoặc đã xử lý trước đó.");
        }

        if (now.isAfter(prop.getExpiresAt())) {
            prop.markExpired(now);
            proposalRepo.saveAndFlush(prop);
            throw new BusinessException(HttpStatus.CONFLICT, "PROPOSAL_EXPIRED", "Đề xuất đã hết hạn (quá 15 phút). Vui lòng yêu cầu trợ lý tạo đề xuất mới.");
        }

        if (!toolRegistry.isSupported(prop.getActionType())) {
            prop.markFailed(now);
            proposalRepo.saveAndFlush(prop);
            throw new BusinessException(HttpStatus.BAD_REQUEST, "UNSUPPORTED_TOOL", "Công cụ không được hỗ trợ.");
        }

        // 2. Re-verify OWNER/EDITOR permission right before execution (catches revoked permissions!)
        TripAuthorizationService.AuthorizedTrip authTrip;
        try {
            authTrip = authService.requireEdit(userId, prop.getTripId());
        } catch (BusinessException ex) {
            prop.markFailed(now);
            proposalRepo.saveAndFlush(prop);
            throw ex;
        }

        // 3. Optimistic version check for itinerary mutations
        if (AiActionDtos.TOOL_ADD_ACTIVITY.equals(prop.getActionType())
            && authTrip.trip().getVersionNumber() != prop.getSourceVersion()) {
            throw new BusinessException(
                HttpStatus.CONFLICT,
                "VERSION_CONFLICT",
                "Lịch trình chuyến đi đã thay đổi ở phiên khác. Vui lòng yêu cầu trợ lý kiểm tra lại khung giờ trước khi xác nhận."
            );
        }

        // 4. Execute through existing domain services
        List<Long> createdIds = new ArrayList<>();
        String message;
        String viewHref;

        if (AiActionDtos.TOOL_ADD_CHECKLIST.equals(prop.getActionType())) {
            List<ChecklistProposalItemDto> items = readChecklistItems(prop.getPayloadJson());
            ChecklistBoardDto liveBoard = tripUtilitiesService.getChecklist(userId, prop.getTripId(), null, null, null, null);
            Set<String> liveNorms = new HashSet<>();
            for (ChecklistItemFullDto ex : liveBoard.items()) {
                liveNorms.add(AiActionValidator.normalize(ex.title()));
            }

            Set<Integer> allowedIdx = req.selectedIndices() != null ? new HashSet<>(req.selectedIndices()) : null;
            for (int i = 0; i < items.size(); i++) {
                ChecklistProposalItemDto item = items.get(i);
                boolean keep = allowedIdx != null ? allowedIdx.contains(i) : item.selected();
                if (!keep) continue;
                if (liveNorms.contains(AiActionValidator.normalize(item.title()))) continue;

                ChecklistItemFullDto created = tripUtilitiesService.addChecklistItem(
                    userId, prop.getTripId(),
                    new ChecklistItemCreateRequest(
                        item.title(), "Thêm qua Trợ lý AI", item.category(),
                        Math.max(1, item.quantity()), item.priority(), null, "SHARED", null
                    )
                );
                createdIds.add(created.id());
                liveNorms.add(AiActionValidator.normalize(item.title()));
            }
            if (createdIds.isEmpty()) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "NO_ITEMS_SELECTED", "Không có mục mới nào được chọn (hoặc tất cả đã tồn tại trong checklist).");
            }
            message = "Đã thêm thành công " + createdIds.size() + " mục vào checklist chuyến đi.";
            viewHref = "/app/checklist?tripId=" + prop.getTripId();
        } else {
            ActivityProposalPayloadDto act = fromJson(prop.getPayloadJson(), ActivityProposalPayloadDto.class);
            TripItineraryViewDto liveItin = tripManagementService.getTripItinerary(userId, prop.getTripId());
            AiActionValidator.ValidatedActivityResult recheck = validator.validateActivityProposal(
                liveItin, null, act.dayNumber(), act.startTime(), act.endTime(),
                act.title(), act.placeName(), act.category(), act.estimatedCostVnd(), act.notes()
            );
            if (recheck.activity().lockedConflict()) {
                throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "LOCKED_ACTIVITY_CONFLICT",
                    "Khung giờ này đang xung đột với một hoạt động đã khóa. Hãy đổi sang khung giờ khác trước khi xác nhận."
                );
            }

            LocalDate actDate = act.date() != null && !act.date().isBlank() ? LocalDate.parse(act.date()) : null;
            Set<Long> beforeIds = new HashSet<>();
            liveItin.days().forEach(d -> d.activities().forEach(a -> beforeIds.add(a.id())));

            TripItineraryViewDto updatedItin = tripManagementService.addTripActivity(
                userId, prop.getTripId(), act.dayNumber(),
                new TripActivityUpsertRequest(
                    actDate, act.startTime(), act.endTime(), 90,
                    act.title(), act.category(), act.placeName(), null,
                    act.estimatedCostVnd(), "PER_GROUP", null, act.notes(),
                    false, "PLANNED", prop.getSourceVersion()
                )
            );
            updatedItin.days().forEach(d -> d.activities().forEach(a -> {
                if (!beforeIds.contains(a.id())) createdIds.add(a.id());
            }));
            message = "Đã thêm hoạt động \"" + act.title() + "\" vào Ngày " + act.dayNumber()
                + " (" + act.startTime() + "–" + act.endTime() + ").";
            viewHref = "/app/trips/" + prop.getTripId();
        }

        prop.markExecuted(idemKey, toJson(createdIds), now);
        proposalRepo.saveAndFlush(prop);

        return new ExecuteActionResponseDto(
            prop.getId(), prop.getTripId(), prop.getActionType(), prop.getStatus(),
            message, createdIds.size(), createdIds, viewHref, true, false
        );
    }

    @Transactional
    public void cancelProposal(Long userId, String proposalId) {
        AiActionProposal prop = proposalRepo.findByIdAndUserId(proposalId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đề xuất cần hủy."));
        if ("PENDING".equals(prop.getStatus())) {
            prop.markCancelled(clock.instant());
            proposalRepo.saveAndFlush(prop);
        }
    }

    @Transactional
    public UndoActionResponseDto undoProposal(Long userId, String proposalId) {
        AiActionProposal prop = proposalRepo.findByIdAndUserId(proposalId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thao tác để hoàn tác."));

        if ("UNDONE".equals(prop.getStatus())) {
            return new UndoActionResponseDto(prop.getId(), prop.getTripId(), prop.getActionType(), "UNDONE", "Thao tác đã được hoàn tác trước đó.", 0);
        }
        if (!"EXECUTED".equals(prop.getStatus())) {
            throw new BusinessException(HttpStatus.CONFLICT, "UNDO_NOT_ALLOWED", "Chỉ có thể hoàn tác thao tác đã thực thi.");
        }

        authService.requireEdit(userId, prop.getTripId());
        List<Long> createdIds = readLongList(prop.getExecutedResultJson());
        int removed = 0;

        if (AiActionDtos.TOOL_ADD_CHECKLIST.equals(prop.getActionType())) {
            for (Long id : createdIds) {
                try {
                    tripUtilitiesService.deleteChecklistItem(userId, prop.getTripId(), id);
                    removed++;
                } catch (Exception ignored) {}
            }
        } else if (AiActionDtos.TOOL_ADD_ACTIVITY.equals(prop.getActionType())) {
            for (Long id : createdIds) {
                try {
                    tripManagementService.deleteTripActivity(userId, prop.getTripId(), id);
                    removed++;
                } catch (Exception ignored) {}
            }
        }

        prop.markUndone(clock.instant());
        proposalRepo.saveAndFlush(prop);

        return new UndoActionResponseDto(
            prop.getId(), prop.getTripId(), prop.getActionType(), "UNDONE",
            "Đã hoàn tác và gỡ " + removed + " mục vừa thêm.",
            removed
        );
    }

    // ==================== INTENT PARSING HELPERS ====================

    private void supersedePendingInConversation(Long userId, String conversationId) {
        Instant now = clock.instant();
        for (AiActionProposal old : proposalRepo.findByUserIdAndConversationIdAndStatusOrderByCreatedAtDesc(userId, conversationId, "PENDING")) {
            old.markSuperseded(now);
            proposalRepo.save(old);
        }
    }

    private Long resolveTripId(Long userId, String scopeId, String norm) {
        for (TripChoiceDto t : dataToolService.listAccessibleTrips(userId)) {
            String nt = AiActionValidator.normalize(t.title());
            String nd = AiActionValidator.normalize(t.destination());
            if ((nt.length() >= 4 && norm.contains(nt)) || (nd.length() >= 4 && norm.contains(nd))) {
                return t.tripId();
            }
        }
        if (scopeId != null && !scopeId.isBlank()) {
            try {
                return Long.parseLong(scopeId.strip());
            } catch (NumberFormatException ignored) {}
        }
        return null;
    }

    private static boolean isForbiddenActionCommand(String norm) {
        return norm.contains("chuyen tien") || norm.contains("thanh toan tu dong")
            || norm.contains("dat phong giup") || norm.contains("xoa chuyen di")
            || norm.contains("xoa tai khoan") || norm.contains("doi quyen thanh vien")
            || norm.contains("nang cap goi");
    }

    private static boolean isAdvisoryQuestionOnly(String norm) {
        if (norm.contains("co nen ") || norm.contains("nen mang gi") || norm.contains("goi y nhung do")
            || norm.contains("cach them") || norm.contains("lam sao them") || norm.contains("o dau")) {
            // Ngoại trừ "thêm những món đồ còn thiếu..."
            return !norm.startsWith("them ");
        }
        return false;
    }

    private static final Pattern COMPOUND_SPLIT_PAT = Pattern.compile(
        "(?iu)(?:\\s*;\\s*|\\s+và\\s+(?=(?:hãy\\s+)?(?:thêm|bổ\\s+sung|xếp|chèn|đặt|thanh\\s+toán|chuyển\\s+tiền|xóa|mời|công\\s+khai)\\b))"
    );

    static String[] splitCompoundClauses(String rawMessage) {
        if (rawMessage == null || rawMessage.isBlank()) return new String[0];
        String[] parts = COMPOUND_SPLIT_PAT.split(rawMessage.trim());
        List<String> cleaned = new ArrayList<>();
        for (String p : parts) {
            String t = p.trim();
            if (t.length() >= 3) cleaned.add(t);
        }
        return cleaned.size() > 1 ? cleaned.toArray(new String[0]) : new String[]{rawMessage.trim()};
    }

    private ActionTurnOutcome handleCompoundClauses(
        Long userId,
        String conversationId,
        String scopeId,
        Integer activeDayNumber,
        String[] clauses
    ) {
        String primaryClause = null;
        List<String> secondarySupported = new ArrayList<>();
        List<String> unsupported = new ArrayList<>();

        for (String clause : clauses) {
            String cn = AiActionValidator.normalize(clause);
            if (isForbiddenActionCommand(cn)) {
                unsupported.add(clause);
            } else if (isAddChecklistCommand(cn) || isAddActivityCommand(cn)) {
                if (primaryClause == null) primaryClause = clause;
                else secondarySupported.add(clause);
            } else {
                unsupported.add(clause);
            }
        }

        if (primaryClause == null) {
            return ActionTurnOutcome.notAction();
        }

        ActionTurnOutcome primary = tryHandleActionIntent(
            userId, conversationId, null, scopeId, activeDayNumber, primaryClause
        );
        if (!primary.handled()) {
            return primary;
        }

        StringBuilder sb = new StringBuilder();
        sb.append("Mình đã tách yêu cầu của bạn thành nhiều việc riêng biệt:\n");
        sb.append("• Việc 1 (đã tạo thẻ xác nhận bên dưới): ").append(primaryClause).append("\n");

        List<String> nextSuggestions = new ArrayList<>(primary.suggestions());
        for (int i = 0; i < secondarySupported.size(); i++) {
            String sec = secondarySupported.get(i);
            sb.append("• Việc ").append(i + 2).append(" (chờ xử lý tiếp): ").append(sec)
                .append(" — nhấn gợi ý bên dưới để tạo thẻ xác nhận riêng sau khi xem xong việc 1.\n");
            nextSuggestions.add(0, sec);
        }
        for (String bad : unsupported) {
            sb.append("• Chưa hỗ trợ tự động (vui lòng thao tác trực tiếp): ").append(bad).append("\n");
        }
        sb.append("\n").append(primary.reply());

        List<String> dedupSug = new ArrayList<>(new LinkedHashSet<>(nextSuggestions)).stream().limit(4).toList();
        return new ActionTurnOutcome(
            true, sb.toString().trim(), primary.proposal(), primary.navActions(), dedupSug, primary.tripChoices()
        );
    }

    private static boolean isCancelPendingCommand(String norm) {
        return norm.equals("huy") || norm.equals("bo qua") || norm.equals("thoi")
            || norm.contains("huy de xuat") || norm.contains("bo yeu cau") || norm.contains("huy yeu cau");
    }

    private static boolean isRefinementForPending(String norm, AiActionProposal pending) {
        if (!AiActionDtos.TOOL_ADD_ACTIVITY.equals(pending.getActionType())) return false;
        return SHIFT_LATER_PAT.matcher(norm).find()
            || SHIFT_EARLIER_PAT.matcher(norm).find()
            || HOUR_PAT.matcher(norm).find()
            || norm.startsWith("doi sang ")
            || norm.startsWith("chuyen sang ")
            || norm.startsWith("buoi chieu")
            || norm.startsWith("buoi sang")
            || norm.startsWith("buoi toi");
    }

    private static boolean isAddChecklistCommand(String norm) {
        boolean hasAdd = norm.startsWith("them ") || norm.contains(" them ") || norm.startsWith("bo sung ");
        if (!hasAdd) return false;
        return norm.contains("checklist") || norm.contains("hanh ly") || norm.contains("do can mang")
            || norm.contains("mon do") || norm.contains("ao mua") || norm.contains("kem chong nang")
            || norm.contains("kinh ram") || norm.contains("pin du phong");
    }

    private static boolean isAddActivityCommand(String norm) {
        if (norm.contains("khung gio trong") && (norm.contains("shopping") || norm.contains("di ") || norm.contains("them "))) {
            return true;
        }
        boolean hasAdd = norm.startsWith("them ") || norm.contains(" them ") || norm.startsWith("xep ") || norm.startsWith("chen ");
        if (!hasAdd) return false;
        return norm.contains("vao ngay") || norm.contains("lich trinh") || norm.contains("vao buoi")
            || norm.contains("hoat dong") || norm.contains("sau bua trua") || norm.contains("vao chuyen di")
            || DAY_NUM_PAT.matcher(norm).find();
    }

    private static List<String> extractChecklistItems(String raw) {
        String cleaned = raw.trim()
            .replaceAll("(?i)^(?:hãy\\s+|giúp\\s+mình\\s+|mình\\s+muốn\\s+)?(?:thêm|bổ\\s+sung)\\s+", "")
            .replaceAll("(?i)\\s+(?:vào|cho)\\s+(?:checklist|hành\\s+lý|danh\\s+sách).*$", "")
            .replaceAll("[.!?]+$", "")
            .trim();
        if (cleaned.isBlank()) return List.of();
        String[] parts = cleaned.split("(?i)(?:\\s*,\\s*|\\s*;\\s*|\\s*\\+\\s*|\\s+và\\s+|\\s+với\\s+)");
        List<String> out = new ArrayList<>();
        for (String p : parts) {
            String item = p.trim();
            if (item.length() >= 2) out.add(item);
        }
        return out;
    }

    private static String extractActivityTitle(String raw) {
        String cleaned = raw.trim()
            .replaceAll("(?i)^(?:hãy\\s+|giúp\\s+mình\\s+|tìm\\s+khung\\s+giờ\\s+trống\\s+để\\s+(?:tôi|mình)\\s+)?(?:thêm|xếp|chèn)?\\s*(?:một\\s+|hoạt\\s+động\\s+)?", "")
            .replaceAll("(?i)\\s+(?:vào|cho)\\s+(?:ngày|buổi|lịch\\s+trình|chuyến\\s+đi).*$", "")
            .replaceAll("(?i)\\s+(?:lúc|khoảng)\\s+\\d{1,2}.*$", "")
            .replaceAll("[.!?]+$", "")
            .trim();
        return cleaned.length() >= 2 ? Character.toUpperCase(cleaned.charAt(0)) + cleaned.substring(1) : "Hoạt động tham quan";
    }

    private static int extractDayNumber(String norm, int fallback) {
        Matcher m = DAY_NUM_PAT.matcher(norm);
        if (m.find()) {
            try {
                return Integer.parseInt(m.group(1));
            } catch (NumberFormatException ignored) {}
        }
        return fallback;
    }

    private static String extractPeriod(String norm) {
        if (norm.contains("buoi sang") || norm.contains("sang ")) return "morning";
        if (norm.contains("buoi chieu") || norm.contains("chieu ")) return "afternoon";
        if (norm.contains("buoi toi") || norm.contains("toi ")) return "evening";
        return null;
    }

    private static LocalTime extractExplicitStartTime(String norm) {
        Matcher m = HOUR_PAT.matcher(norm);
        if (!m.find()) return null;
        int hour = Integer.parseInt(m.group(1));
        int min = m.group(2) != null ? Integer.parseInt(m.group(2)) : 0;
        if (hour >= 1 && hour <= 6 && (norm.contains("chieu") || norm.contains("toi"))) {
            hour += 12;
        }
        if (hour < 0 || hour > 23 || min < 0 || min > 59) return null;
        return LocalTime.of(hour, min);
    }

    public Optional<ActionProposalDto> findProposalDto(Long userId, String proposalId) {
        if (proposalId == null || proposalId.isBlank()) return Optional.empty();
        return proposalRepo.findByIdAndUserId(proposalId, userId).map(e -> {
            String effectiveStatus = e.getStatus();
            if ("PENDING".equals(effectiveStatus) && e.getExpiresAt() != null && e.getExpiresAt().isBefore(clock.instant())) {
                effectiveStatus = "EXPIRED";
            }
            String tripTitle = "Chuyến đi";
            try {
                tripTitle = tripManagementService.getTripItinerary(userId, e.getTripId()).trip().title();
            } catch (Exception ignored) {
                // Keep generic label if user no longer has access
            }
            List<ChecklistProposalItemDto> checklist = null;
            ActivityProposalPayloadDto activity = null;
            List<String> warnings = List.of();
            try {
                if (AiActionDtos.TOOL_ADD_CHECKLIST.equals(e.getActionType())) {
                    checklist = readChecklistItems(e.getPayloadJson());
                } else {
                    activity = fromJson(e.getPayloadJson(), ActivityProposalPayloadDto.class);
                }
                if (e.getWarningsJson() != null && !e.getWarningsJson().isBlank()) {
                    warnings = objectMapper.readValue(e.getWarningsJson(), new TypeReference<List<String>>() {});
                }
            } catch (Exception ignored) {
                // Ignore malformed historical payload
            }
            return new ActionProposalDto(
                e.getId(), e.getConversationId(), e.getTripId(), tripTitle,
                e.getActionType(), e.getTitle(), e.getSummary(),
                checklist, activity, warnings != null ? warnings : List.of(),
                e.getSourceVersion(), effectiveStatus, e.getExpiresAt(), true
            );
        });
    }

    private ActionProposalDto toDto(
        AiActionProposal e,
        String tripTitle,
        List<ChecklistProposalItemDto> checklist,
        ActivityProposalPayloadDto activity,
        List<String> warnings
    ) {
        return new ActionProposalDto(
            e.getId(), e.getConversationId(), e.getTripId(), tripTitle,
            e.getActionType(), e.getTitle(), e.getSummary(),
            checklist, activity, warnings,
            e.getSourceVersion(), e.getStatus(), e.getExpiresAt(), true
        );
    }

    private String toJson(Object value) {
        return objectMapper.writeValueAsString(value);
    }

    private <T> T fromJson(String json, Class<T> type) {
        if (json == null || json.isBlank()) return null;
        return objectMapper.readValue(json, type);
    }

    private List<ChecklistProposalItemDto> readChecklistItems(String json) {
        if (json == null || json.isBlank()) return List.of();
        return objectMapper.readValue(json, new TypeReference<List<ChecklistProposalItemDto>>() {});
    }

    private List<Long> readLongList(String json) {
        if (json == null || json.isBlank()) return List.of();
        return objectMapper.readValue(json, new TypeReference<List<Long>>() {});
    }
}
