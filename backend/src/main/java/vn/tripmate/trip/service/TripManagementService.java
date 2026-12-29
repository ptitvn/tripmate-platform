package vn.tripmate.trip.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import vn.tripmate.utilities.service.DomainNotificationEvent;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.ai.dto.AiItineraryActivityDto;
import vn.tripmate.ai.dto.AiItineraryDayDto;
import vn.tripmate.ai.dto.AiQuotaStatusDto;
import vn.tripmate.ai.dto.Phase03CustomizationDtos.ActivitySuggestionItem;
import vn.tripmate.ai.entity.AiItinerary;
import vn.tripmate.ai.prompt.PromptBuilder;
import vn.tripmate.ai.provider.LlmClient;
import vn.tripmate.ai.provider.LlmCompletionResult;
import vn.tripmate.ai.repository.AiItineraryRepository;
import vn.tripmate.ai.service.AiUsageService;
import vn.tripmate.ai.validation.ItineraryValidationService;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.itinerary.ActivityRepository;
import vn.tripmate.itinerary.TripActivity;
import vn.tripmate.finance.service.TripBudgetInitializer;
import vn.tripmate.member.MemberRepository;
import vn.tripmate.member.TripMember;
import vn.tripmate.trip.Trip;
import vn.tripmate.trip.TripRepository;
import vn.tripmate.trip.TripRequest;
import vn.tripmate.trip.dto.Phase04TripDtos.*;
import vn.tripmate.trip.entity.*;
import vn.tripmate.trip.repository.*;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class TripManagementService {
    private static final Set<String> VALID_STATUSES = Set.of("DRAFT", "PLANNED", "ONGOING", "COMPLETED", "CANCELLED", "ARCHIVED");
    private static final Set<String> VALID_VISIBILITIES = Set.of("PRIVATE", "SHARED", "PUBLIC");

    private final TripRepository tripRepo;
    private final TripDayRepository dayRepo;
    private final ActivityRepository activityRepo;
    private final MemberRepository legacyMemberRepo;
    private final TripCollaboratorRepository collabRepo;
    private final TripInvitationRepository invitationRepo;
    private final TripShareRepository shareRepo;
    private final AiItineraryRepository aiItineraryRepo;
    private final UserRepository userRepo;
    private final TripAuthorizationService authService;
    private final AiUsageService aiUsageService;
    private final PromptBuilder promptBuilder;
    private final LlmClient llmClient;
    private final ItineraryValidationService itineraryValidator;
    private final ObjectMapper objectMapper;
    private final TripBudgetInitializer budgetInitializer;

    @Autowired(required = false)
    private ApplicationEventPublisher eventPublisher;

    @Autowired(required = false)
    private vn.tripmate.finance.service.TripFinanceService financeService;

    @Autowired(required = false)
    private vn.tripmate.finance.repository.FinanceExpenseRepository financeExpenseRepo;

    private void emitNotif(DomainNotificationEvent ev) {
        if (eventPublisher != null) eventPublisher.publishEvent(ev);
    }

    public TripManagementService(
        TripRepository tripRepo,
        TripDayRepository dayRepo,
        ActivityRepository activityRepo,
        MemberRepository legacyMemberRepo,
        TripCollaboratorRepository collabRepo,
        TripInvitationRepository invitationRepo,
        TripShareRepository shareRepo,
        AiItineraryRepository aiItineraryRepo,
        UserRepository userRepo,
        TripAuthorizationService authService,
        AiUsageService aiUsageService,
        PromptBuilder promptBuilder,
        LlmClient llmClient,
        ItineraryValidationService itineraryValidator,
        ObjectMapper objectMapper,
        TripBudgetInitializer budgetInitializer
    ) {
        this.tripRepo = tripRepo;
        this.dayRepo = dayRepo;
        this.activityRepo = activityRepo;
        this.legacyMemberRepo = legacyMemberRepo;
        this.collabRepo = collabRepo;
        this.invitationRepo = invitationRepo;
        this.shareRepo = shareRepo;
        this.aiItineraryRepo = aiItineraryRepo;
        this.userRepo = userRepo;
        this.authService = authService;
        this.aiUsageService = aiUsageService;
        this.promptBuilder = promptBuilder;
        this.llmClient = llmClient;
        this.itineraryValidator = itineraryValidator;
        this.objectMapper = objectMapper;
        this.budgetInitializer = budgetInitializer;
    }

    // ==================== AI-T033: CONVERT AI ITINERARY TO ACTIVE TRIP (0 Credit) ====================

    @Transactional
    public ApplyAiItineraryResponse applyAiItineraryToTrip(Long userId, String aiItineraryId, ApplyAiItineraryRequest req) {
        AiItinerary ai = aiItineraryRepo.findByIdAndUserId(aiItineraryId, userId)
            .orElseThrow(() -> new BusinessException(
                HttpStatus.NOT_FOUND, "AI_ITINERARY_NOT_FOUND",
                "Không tìm thấy lịch trình AI hoặc bạn không có quyền chuyển đổi."
            ));

        String mode = req.mode().strip().toUpperCase(Locale.ROOT);
        if (!Set.of("CREATE_NEW", "SAVE_AS_DRAFT", "APPLY_TO_EXISTING").contains(mode)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_APPLY_MODE", "Chế độ áp dụng không hợp lệ.");
        }

        // Idempotency check for CREATE_NEW / SAVE_AS_DRAFT
        String idem = normalizeIdem(req.idempotencyKey());
        if (idem != null && !"APPLY_TO_EXISTING".equals(mode)) {
            Optional<Trip> existing = tripRepo.findByOwnerIdAndApplyIdempotencyKey(userId, idem);
            if (existing.isPresent()) {
                Trip t = existing.get();
                return new ApplyAiItineraryResponse(
                    t.getId(), t.getTitle(), t.getStatus(), t.getSourceType(), t.getSourceAiItineraryId(),
                    dayRepo.findAllByTripIdOrderByDayNumberAsc(t.getId()).size(),
                    (int) activityRepo.countByTripId(t.getId()),
                    true
                );
            }
        }

        ItineraryValidationService.ValidatedItinerary payload = readAiPayload(ai);
        String finalTitle = hasText(req.title()) ? req.title().strip() : truncate(ai.getTitle(), 120);
        String finalDesc = req.description() != null ? req.description().strip() : ai.getDescription();

        if ("APPLY_TO_EXISTING".equals(mode)) {
            if (req.targetTripId() == null) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "MISSING_TARGET_TRIP", "Vui lòng chọn chuyến đi đích cần áp dụng.");
            }
            TripAuthorizationService.AuthorizedTrip auth = authService.requireEdit(userId, req.targetTripId());
            Trip target = auth.trip();
            if (req.expectedTripVersion() != null && target.getVersionNumber() != req.expectedTripVersion()) {
                throw new BusinessException(HttpStatus.CONFLICT, "VERSION_CONFLICT", "Chuyến đi đích đã thay đổi. Vui lòng tải lại trước khi áp dụng.");
            }
            // Giữ nguyên các hoạt động đã khóa của chuyến đi đích
            List<TripActivity> existingActs = activityRepo.findAllByTripIdOrderByActivityDateAscStartTimeAscIdAsc(target.getId());
            if (Boolean.TRUE.equals(req.replaceExistingUnlocked())) {
                List<TripActivity> toRemove = existingActs.stream().filter(a -> !a.isLocked()).toList();
                activityRepo.deleteAll(toRemove);
            }
            int copiedActs = copyAiDaysAndActivities(target, payload.days(), false);
            target.bumpVersion();
            tripRepo.save(target);
            return new ApplyAiItineraryResponse(
                target.getId(), target.getTitle(), target.getStatus(), target.getSourceType(),
                ai.getId(), payload.days().size(), copiedActs, false
            );
        }

        // CREATE_NEW or SAVE_AS_DRAFT (always PRIVATE by default)
        String status = "SAVE_AS_DRAFT".equals(mode)
            ? "DRAFT"
            : (hasText(req.status()) && VALID_STATUSES.contains(req.status().toUpperCase(Locale.ROOT))
                ? req.status().toUpperCase(Locale.ROOT)
                : "PLANNED");

        Trip trip = new Trip(userId, new TripRequest(
            finalTitle,
            truncate(ai.getDestination(), 120),
            ai.getStartDate(),
            ai.getEndDate(),
            Math.max(ai.getRequestedBudgetVnd(), ai.getEstimatedTotalCostVnd())
        ));
        trip.configureExtended(
            finalDesc,
            ai.getDepartureLocation(),
            ai.getTravelerCount(),
            req.coverImageUrl(),
            ai.getTravelStyle(),
            status,
            "PRIVATE",
            "AI_GENERATED",
            ai.getId(),
            idem
        );
        Trip savedTrip = tripRepo.saveAndFlush(trip);

        // Create Owner collaborator + linked TripMember for account-based finance & AI
        collabRepo.save(new TripCollaborator(savedTrip.getId(), userId, "OWNER"));
        if (legacyMemberRepo.findByTripIdAndUserId(savedTrip.getId(), userId).isEmpty()) {
            legacyMemberRepo.save(new TripMember(savedTrip.getId(), resolveMemberName(userId), userId));
        }
        long aiBaseline = ai.getEstimatedTotalCostVnd();
        long initialTotal = savedTrip.getBudgetVnd() > 0 ? savedTrip.getBudgetVnd() : aiBaseline;
        budgetInitializer.initializeInCurrentTx(savedTrip.getId(), initialTotal, aiBaseline);

        int copiedActs = copyAiDaysAndActivities(savedTrip, payload.days(), true);

        return new ApplyAiItineraryResponse(
            savedTrip.getId(), savedTrip.getTitle(), savedTrip.getStatus(),
            savedTrip.getSourceType(), savedTrip.getSourceAiItineraryId(),
            payload.days().size(), copiedActs, false
        );
    }

    private int copyAiDaysAndActivities(Trip trip, List<AiItineraryDayDto> aiDays, boolean createDays) {
        int count = 0;
        if (createDays) {
            dayRepo.deleteAllByTripId(trip.getId());
        }
        for (int i = 0; i < aiDays.size(); i++) {
            AiItineraryDayDto d = aiDays.get(i);
            LocalDate date = trip.getStartDate().plusDays(i);
            if (date.isAfter(trip.getEndDate())) date = trip.getEndDate();
            if (createDays) {
                dayRepo.save(new TripDay(trip.getId(), d.dayNumber(), date, truncate(d.title(), 200), d.description(), i));
            }
            List<AiItineraryActivityDto> acts = d.activities() == null ? List.of() : d.activities();
            for (int j = 0; j < acts.size(); j++) {
                AiItineraryActivityDto a = acts.get(j);
                TripActivity ta = new TripActivity(
                    trip.getId(),
                    date,
                    safeTime(a.startTime(), "09:00"),
                    truncate(a.title(), 120),
                    truncate(a.placeName(), 150),
                    truncate(a.preparationNotes() != null ? a.preparationNotes() : a.description(), 500)
                );
                ta.configureExtended(
                    safeTime(a.endTime(), null),
                    a.durationMinutes() > 0 ? a.durationMinutes() : 90,
                    a.category(),
                    truncate(a.address(), 200),
                    Math.max(0L, a.estimatedCost()),
                    a.costBasis(),
                    truncate(a.transportationSuggestion(), 120),
                    j,
                    a.isLocked(),
                    "PLANNED",
                    a.activityId()
                );
                activityRepo.save(ta);
                count++;
            }
        }
        return count;
    }

    // ==================== AI-T035: REAL USER DASHBOARD ====================

    @Transactional
    public DashboardSummaryDto getDashboardSummary(Long userId) {
        List<TripWorkspaceSummaryDto> all = listWorkspaceTrips(userId, "ALL", null);
        LocalDate today = LocalDate.now();

        long upcoming = 0;
        long ongoing = 0;
        long completed = 0;
        long drafts = 0;
        TripWorkspaceSummaryDto nextUpcoming = null;

        for (TripWorkspaceSummaryDto t : all) {
            if ("ARCHIVED".equals(t.status()) || "CANCELLED".equals(t.status())) continue;
            if ("DRAFT".equals(t.status())) {
                drafts++;
            } else if ("COMPLETED".equals(t.status()) || t.endDate().isBefore(today)) {
                completed++;
            } else if (!t.startDate().isAfter(today) && !t.endDate().isBefore(today)) {
                ongoing++;
            } else {
                upcoming++;
                if (nextUpcoming == null || t.startDate().isBefore(nextUpcoming.startDate())) {
                    nextUpcoming = t;
                }
            }
        }

        long aiItinCount = aiItineraryRepo.findTop20ByUserIdAndStatusOrderByCreatedAtDesc(userId, "SUCCEEDED").size();
        AiQuotaStatusDto quota = aiUsageService.getQuotaStatus(userId);
        List<TripWorkspaceSummaryDto> recent = all.stream()
            .filter(t -> !"ARCHIVED".equals(t.status()))
            .limit(6)
            .toList();

        return new DashboardSummaryDto(
            all.size(), upcoming, ongoing, completed, drafts,
            aiItinCount, quota.creditsRemaining(), quota.dailyRequestsUsed(), quota.dailyRequestLimit(),
            nextUpcoming, recent
        );
    }

    // ==================== AI-T034: TRIP MANAGEMENT CRUD ====================

    @Transactional(readOnly = true)
    public List<TripWorkspaceSummaryDto> listWorkspaceTrips(Long userId, String filter, String query) {
        Map<Long, String> roleByTrip = new LinkedHashMap<>();
        List<Trip> owned = tripRepo.findAllByOwnerIdOrderByIdDesc(userId);
        for (Trip t : owned) roleByTrip.put(t.getId(), "OWNER");

        List<TripCollaborator> memberships = collabRepo.findAllByUserIdAndStatus(userId, "ACTIVE");
        List<Long> sharedTripIds = new ArrayList<>();
        for (TripCollaborator c : memberships) {
            if (!roleByTrip.containsKey(c.getTripId())) {
                roleByTrip.put(c.getTripId(), c.getRole());
                sharedTripIds.add(c.getTripId());
            }
        }

        List<Trip> allTrips = new ArrayList<>(owned);
        if (!sharedTripIds.isEmpty()) {
            allTrips.addAll(tripRepo.findAllByIdInOrderByIdDesc(sharedTripIds));
        }

        LocalDate today = LocalDate.now();
        String normFilter = filter == null ? "ALL" : filter.strip().toUpperCase(Locale.ROOT);
        String normQ = query == null ? "" : query.strip().toLowerCase(Locale.ROOT);

        return allTrips.stream()
            .filter(t -> matchesFilter(t, normFilter, today))
            .filter(t -> normQ.isEmpty()
                || t.getTitle().toLowerCase(Locale.ROOT).contains(normQ)
                || t.getDestination().toLowerCase(Locale.ROOT).contains(normQ))
            .map(t -> toWorkspaceSummary(t, roleByTrip.getOrDefault(t.getId(), "VIEWER")))
            .toList();
    }

    private boolean matchesFilter(Trip t, String filter, LocalDate today) {
        return switch (filter) {
            case "ARCHIVED" -> "ARCHIVED".equals(t.getStatus());
            case "DRAFT" -> "DRAFT".equals(t.getStatus());
            case "COMPLETED" -> "COMPLETED".equals(t.getStatus()) || (!"ARCHIVED".equals(t.getStatus()) && !"DRAFT".equals(t.getStatus()) && t.getEndDate().isBefore(today));
            case "ONGOING" -> !"ARCHIVED".equals(t.getStatus()) && !"DRAFT".equals(t.getStatus()) && !t.getStartDate().isAfter(today) && !t.getEndDate().isBefore(today);
            case "UPCOMING" -> !"ARCHIVED".equals(t.getStatus()) && !"DRAFT".equals(t.getStatus()) && t.getStartDate().isAfter(today);
            default -> !"ARCHIVED".equals(t.getStatus());
        };
    }

    @Transactional
    public TripWorkspaceSummaryDto updateTripMetadata(Long userId, Long tripId, TripMetadataUpdateRequest req) {
        TripAuthorizationService.AuthorizedTrip auth = authService.requireOwner(userId, tripId);
        Trip t = auth.trip();
        if (req.expectedVersion() != null && t.getVersionNumber() != req.expectedVersion()) {
            throw new BusinessException(HttpStatus.CONFLICT, "VERSION_CONFLICT", "Chuyến đi đã được cập nhật bởi phiên khác.");
        }
        LocalDate start = req.startDate() != null ? req.startDate() : t.getStartDate();
        LocalDate end = req.endDate() != null ? req.endDate() : t.getEndDate();
        if (end.isBefore(start) || ChronoUnit.DAYS.between(start, end) > 30) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_DATES", "Khoảng ngày chuyến đi phải từ 1 đến 31 ngày.");
        }
        if (hasText(req.status()) && !VALID_STATUSES.contains(req.status().toUpperCase(Locale.ROOT))) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_STATUS", "Trạng thái chuyến đi không hợp lệ.");
        }
        if (hasText(req.visibility()) && !VALID_VISIBILITIES.contains(req.visibility().toUpperCase(Locale.ROOT))) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_VISIBILITY", "Chế độ hiển thị không hợp lệ.");
        }
        t.updateMetadata(
            req.title(), req.description(), req.departureLocation(), req.destination(),
            req.startDate(), req.endDate(), req.travelerCount(), req.plannedBudgetVnd(),
            req.coverImageUrl(), req.travelStyle(),
            hasText(req.status()) ? req.status().toUpperCase(Locale.ROOT) : null,
            hasText(req.visibility()) ? req.visibility().toUpperCase(Locale.ROOT) : null
        );
        tripRepo.save(t);
        if (req.plannedBudgetVnd() != null) {
            budgetInitializer.syncTotalBudgetInCurrentTx(t.getId(), t.getBudgetVnd());
        }
        return toWorkspaceSummary(t, "OWNER");
    }

    @Transactional
    public TripWorkspaceSummaryDto archiveTrip(Long userId, Long tripId) {
        Trip t = authService.requireOwner(userId, tripId).trip();
        t.setStatus("ARCHIVED");
        tripRepo.save(t);
        return toWorkspaceSummary(t, "OWNER");
    }

    @Transactional
    public TripWorkspaceSummaryDto restoreTrip(Long userId, Long tripId) {
        Trip t = authService.requireOwner(userId, tripId).trip();
        t.setStatus("PLANNED");
        tripRepo.save(t);
        return toWorkspaceSummary(t, "OWNER");
    }

    /** AI-T038: Duplicate Trip (0 Credit, PRIVATE, NEVER copies members/invitations/shares/expenses) */
    @Transactional
    public TripWorkspaceSummaryDto duplicateTrip(Long userId, Long sourceTripId) {
        Trip src = authService.requireView(userId, sourceTripId).trip();
        Trip copy = new Trip(userId, new TripRequest(
            truncate(src.getTitle() + " (Bản sao)", 120),
            src.getDestination(),
            src.getStartDate(),
            src.getEndDate(),
            src.getBudgetVnd()
        ));
        copy.configureExtended(
            src.getDescription(), src.getDepartureLocation(), src.getTravelerCount(),
            src.getCoverImageUrl(), src.getTravelStyle(), "DRAFT", "PRIVATE", "COPIED",
            src.getSourceAiItineraryId(), null
        );
        Trip saved = tripRepo.saveAndFlush(copy);
        collabRepo.save(new TripCollaborator(saved.getId(), userId, "OWNER"));
        legacyMemberRepo.save(new TripMember(saved.getId(), resolveMemberName(userId), userId));

        for (TripDay d : dayRepo.findAllByTripIdOrderByDayNumberAsc(src.getId())) {
            dayRepo.save(new TripDay(saved.getId(), d.getDayNumber(), d.getDate(), d.getTitle(), d.getDescription(), d.getDisplayOrder()));
        }
        for (TripActivity a : activityRepo.findAllByTripIdOrderByActivityDateAscStartTimeAscIdAsc(src.getId())) {
            TripActivity na = new TripActivity(saved.getId(), a.getActivityDate(), a.getStartTime(), a.getTitle(), a.getPlace(), a.getNote());
            na.configureExtended(
                a.getEndTime(), a.getDurationMinutes(), a.getCategory(), a.getAddress(),
                a.getEstimatedCostVnd(), a.getCostBasis(), a.getTransportation(),
                a.getDisplayOrder(), false, "PLANNED", a.getSourceAiActivityId()
            );
            activityRepo.save(na);
        }
        return toWorkspaceSummary(saved, "OWNER");
    }

    // ==================== AI-T036: REAL TRIP ITINERARY MANAGEMENT (0 Credit) ====================

    @Transactional(readOnly = true)
    public TripItineraryViewDto getTripItinerary(Long userId, Long tripId) {
        TripAuthorizationService.AuthorizedTrip auth = authService.requireView(userId, tripId);
        return buildItineraryView(auth.trip(), auth.role());
    }

    @Transactional
    public TripItineraryViewDto addTripActivity(Long userId, Long tripId, int dayNumber, TripActivityUpsertRequest req) {
        TripAuthorizationService.AuthorizedTrip auth = authService.requireEdit(userId, tripId);
        Trip t = auth.trip();
        if (req.expectedVersion() != null && t.getVersionNumber() != req.expectedVersion()) {
            throw new BusinessException(HttpStatus.CONFLICT, "VERSION_CONFLICT", "Chuyến đi đã thay đổi. Vui lòng tải lại.");
        }
        LocalDate date = req.date() != null ? req.date() : t.getStartDate().plusDays(Math.max(0, dayNumber - 1));
        if (date.isBefore(t.getStartDate()) || date.isAfter(t.getEndDate())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "DATE_OUT_OF_RANGE", "Ngày hoạt động phải nằm trong khoảng ngày chuyến đi.");
        }
        TripActivity act = new TripActivity(
            t.getId(), date, req.startTime(), req.title(), req.placeName(),
            req.notes() != null ? req.notes() : ""
        );
        act.configureExtended(
            req.endTime(),
            req.durationMinutes() != null ? req.durationMinutes() : 90,
            req.category(), req.address(),
            req.estimatedCostVnd() != null ? req.estimatedCostVnd() : 0L,
            req.costBasis(), req.transportation(),
            (int) activityRepo.countByTripId(t.getId()),
            Boolean.TRUE.equals(req.locked()),
            hasText(req.status()) ? req.status() : "PLANNED",
            null
        );
        activityRepo.save(act);
        t.bumpVersion();
        tripRepo.save(t);
        return buildItineraryView(t, auth.role());
    }

    @Transactional
    public TripItineraryViewDto updateTripActivity(Long userId, Long tripId, Long activityId, TripActivityUpsertRequest req) {
        TripAuthorizationService.AuthorizedTrip auth = authService.requireEdit(userId, tripId);
        Trip t = auth.trip();
        if (req.expectedVersion() != null && t.getVersionNumber() != req.expectedVersion()) {
            throw new BusinessException(HttpStatus.CONFLICT, "VERSION_CONFLICT", "Chuyến đi đã thay đổi. Vui lòng tải lại.");
        }
        TripActivity act = activityRepo.findByIdAndTripId(activityId, tripId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "ACTIVITY_NOT_FOUND", "Không tìm thấy hoạt động."));
        LocalDate date = req.date() != null ? req.date() : act.getActivityDate();
        if (date.isBefore(t.getStartDate()) || date.isAfter(t.getEndDate())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "DATE_OUT_OF_RANGE", "Ngày hoạt động phải nằm trong khoảng ngày chuyến đi.");
        }
        act.update(new vn.tripmate.itinerary.ActivityRequest(date, req.startTime(), req.title(), req.placeName(), req.notes() != null ? req.notes() : ""));
        act.configureExtended(
            req.endTime() != null ? req.endTime() : act.getEndTime(),
            req.durationMinutes() != null ? req.durationMinutes() : act.getDurationMinutes(),
            req.category() != null ? req.category() : act.getCategory(),
            req.address() != null ? req.address() : act.getAddress(),
            req.estimatedCostVnd() != null ? req.estimatedCostVnd() : act.getEstimatedCostVnd(),
            req.costBasis() != null ? req.costBasis() : act.getCostBasis(),
            req.transportation() != null ? req.transportation() : act.getTransportation(),
            act.getDisplayOrder(),
            req.locked() != null ? req.locked() : act.isLocked(),
            hasText(req.status()) ? req.status() : act.getStatus(),
            act.getSourceAiActivityId()
        );
        activityRepo.save(act);
        t.bumpVersion();
        tripRepo.save(t);
        return buildItineraryView(t, auth.role());
    }

    @Transactional
    public TripItineraryViewDto deleteTripActivity(Long userId, Long tripId, Long activityId) {
        TripAuthorizationService.AuthorizedTrip auth = authService.requireEdit(userId, tripId);
        Trip t = auth.trip();
        TripActivity act = activityRepo.findByIdAndTripId(activityId, tripId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "ACTIVITY_NOT_FOUND", "Không tìm thấy hoạt động."));
        if (act.isLocked()) {
            throw new BusinessException(HttpStatus.CONFLICT, "ACTIVITY_LOCKED", "Hoạt động đang bị khóa. Hãy mở khóa trước khi xóa.");
        }
        activityRepo.delete(act);
        t.bumpVersion();
        tripRepo.save(t);
        return buildItineraryView(t, auth.role());
    }

    @Transactional
    public TripItineraryViewDto reorderTripActivity(Long userId, Long tripId, TripActivityReorderRequest req) {
        TripAuthorizationService.AuthorizedTrip auth = authService.requireEdit(userId, tripId);
        Trip t = auth.trip();
        if (req.targetDate().isBefore(t.getStartDate()) || req.targetDate().isAfter(t.getEndDate())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "DATE_OUT_OF_RANGE", "Ngày đích nằm ngoài khoảng ngày chuyến đi.");
        }
        TripActivity act = activityRepo.findByIdAndTripId(req.activityId(), tripId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "ACTIVITY_NOT_FOUND", "Không tìm thấy hoạt động."));
        if (act.isLocked() && !act.getActivityDate().equals(req.targetDate())) {
            throw new BusinessException(HttpStatus.CONFLICT, "ACTIVITY_LOCKED", "Không thể chuyển hoạt động đã khóa sang ngày khác.");
        }
        act.updateDateAndOrder(req.targetDate(), req.targetOrder());
        activityRepo.save(act);
        t.bumpVersion();
        tripRepo.save(t);
        return buildItineraryView(t, auth.role());
    }

    // ==================== AI-T037: COLLABORATION & INVITATIONS (0 Credit) ====================

    @Transactional(readOnly = true)
    public List<CollaboratorDto> listCollaborators(Long userId, Long tripId) {
        Trip t = authService.requireView(userId, tripId).trip();
        List<TripCollaborator> collabs = collabRepo.findAllByTripIdOrderByIdAsc(tripId);
        List<CollaboratorDto> out = new ArrayList<>();
        boolean ownerPresent = false;
        for (TripCollaborator c : collabs) {
            if (c.getUserId().equals(t.getOwnerId())) ownerPresent = true;
            UserAccount u = userRepo.findById(c.getUserId()).orElse(null);
            out.add(new CollaboratorDto(
                c.getId(), c.getUserId(),
                u != null ? u.getName() : "Thành viên",
                u != null ? u.getEmail() : "",
                c.getRole(), c.getStatus(), c.getJoinedAt()
            ));
        }
        if (!ownerPresent) {
            UserAccount owner = userRepo.findById(t.getOwnerId()).orElse(null);
            out.add(0, new CollaboratorDto(
                0L, t.getOwnerId(),
                owner != null ? owner.getName() : "Chủ sở hữu",
                owner != null ? owner.getEmail() : "",
                "OWNER", "ACTIVE", t.getCreatedAt()
            ));
        }
        return out;
    }

    @Transactional
    public InvitationCreatedResponse createInvitation(Long userId, Long tripId, CreateInvitationRequest req) {
        authService.requireOwner(userId, tripId);
        String role = req.intendedRole().strip().toUpperCase(Locale.ROOT);
        if (!"EDITOR".equals(role) && !"VIEWER".equals(role)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_ROLE", "Quyền mời chỉ hỗ trợ EDITOR hoặc VIEWER.");
        }
        String rawToken = authService.generateSecureToken();
        String hash = authService.sha256Hex(rawToken);
        int days = req.expiresInDays() != null ? req.expiresInDays() : 7;
        Instant expiresAt = Instant.now().plus(days, ChronoUnit.DAYS);
        String targetEmail = hasText(req.targetEmail()) ? req.targetEmail().strip().toLowerCase(Locale.ROOT) : null;
        Long linkMemberId = req.linkMemberId();
        if (linkMemberId != null) {
            TripMember targetMember = legacyMemberRepo.findByIdAndTripId(linkMemberId, tripId)
                .orElseThrow(() -> new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_LINK_MEMBER", "Thành viên được chọn để liên kết không thuộc chuyến đi này."));
            if (targetMember.getUserId() != null) {
                throw new BusinessException(HttpStatus.CONFLICT, "MEMBER_ALREADY_LINKED", "Thành viên này đã được liên kết với một tài khoản khác.");
            }
        }

        TripInvitation inv = new TripInvitation(
            UUID.randomUUID().toString(), tripId, userId, targetEmail, role, hash, expiresAt, linkMemberId
        );
        invitationRepo.save(inv);
        if (targetEmail != null) {
            userRepo.findByEmail(targetEmail).ifPresent(targetUser -> {
                if (!targetUser.getId().equals(userId)) {
                    UserAccount inviter = userRepo.findById(userId).orElse(null);
                    String inviterName = inviter != null ? inviter.getName() : "Thành viên";
                    Trip trip = tripRepo.findById(tripId).orElse(null);
                    String tripTitle = trip != null ? trip.getTitle() : ("Chuyến đi #" + tripId);
                    emitNotif(new DomainNotificationEvent(
                        targetUser.getId(), userId, "TRIP_INVITATION", "TRIP", "HIGH",
                        "Lời mời tham gia chuyến đi",
                        inviterName + " đã mời bạn tham gia chuyến đi \"" + tripTitle + "\" với vai trò " + role + ".",
                        "TRIP", String.valueOf(tripId), "/app/trips/" + tripId,
                        "TRIP_INV:" + inv.getId(), expiresAt
                    ));
                }
            });
        }
        return new InvitationCreatedResponse(inv.getId(), tripId, targetEmail, role, rawToken, expiresAt, inv.getStatus());
    }

    @Transactional(readOnly = true)
    public List<InvitationSummaryDto> listInvitations(Long userId, Long tripId) {
        authService.requireOwner(userId, tripId);
        return invitationRepo.findAllByTripIdOrderByCreatedAtDesc(tripId).stream()
            .map(i -> new InvitationSummaryDto(i.getId(), i.getTargetEmail(), i.getIntendedRole(), i.getExpiresAt(), i.getStatus(), i.getCreatedAt()))
            .toList();
    }

    @Transactional
    public void revokeInvitation(Long userId, Long tripId, String invitationId) {
        authService.requireOwner(userId, tripId);
        TripInvitation inv = invitationRepo.findByIdAndTripId(invitationId, tripId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "INVITATION_NOT_FOUND", "Không tìm thấy lời mời."));
        inv.markRevoked();
        invitationRepo.save(inv);
    }

    @Transactional
    public CollaboratorDto acceptInvitation(Long userId, String userEmail, AcceptInvitationRequest req) {
        String hash = authService.sha256Hex(req.inviteToken().strip());
        TripInvitation inv = invitationRepo.findByTokenHash(hash)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "INVITATION_INVALID", "Liên kết mời không hợp lệ."));
        if (!"PENDING".equals(inv.getStatus())) {
            throw new BusinessException(HttpStatus.CONFLICT, "INVITATION_UNAVAILABLE", "Lời mời đã được sử dụng hoặc đã bị thu hồi.");
        }
        if (inv.getExpiresAt().isBefore(Instant.now())) {
            inv.markExpired();
            invitationRepo.save(inv);
            throw new BusinessException(HttpStatus.GONE, "INVITATION_EXPIRED", "Lời mời đã hết hạn.");
        }
        if (hasText(inv.getTargetEmail()) && !inv.getTargetEmail().equalsIgnoreCase(userEmail)) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "INVITATION_EMAIL_MISMATCH", "Lời mời này dành cho tài khoản email khác.");
        }
        Trip trip = tripRepo.findById(inv.getTripId())
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "TRIP_NOT_FOUND", "Chuyến đi không còn tồn tại."));
        if (trip.getOwnerId().equals(userId) || collabRepo.findByTripIdAndUserId(trip.getId(), userId).isPresent()) {
            throw new BusinessException(HttpStatus.CONFLICT, "ALREADY_MEMBER", "Bạn đã là thành viên của chuyến đi này.");
        }

        TripCollaborator saved = collabRepo.save(new TripCollaborator(trip.getId(), userId, inv.getIntendedRole()));
        inv.markAccepted();
        invitationRepo.save(inv);

        UserAccount u = userRepo.findById(userId).orElse(null);
        String memberName = truncateMemberName(u != null ? u.getName() : "Thành viên");

        // Link or create TripMember (idempotent on re-invite; never duplicates for the same account)
        Optional<TripMember> existingLinked = legacyMemberRepo.findByTripIdAndUserId(trip.getId(), userId);
        if (existingLinked.isEmpty()) {
            if (inv.getLinkMemberId() != null) {
                TripMember toLink = legacyMemberRepo.findByIdAndTripId(inv.getLinkMemberId(), trip.getId())
                    .orElseThrow(() -> new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_LINK_MEMBER", "Thành viên được gán trong lời mời không còn tồn tại."));
                if (toLink.getUserId() != null && !toLink.getUserId().equals(userId)) {
                    throw new BusinessException(HttpStatus.CONFLICT, "MEMBER_ALREADY_LINKED", "Thành viên được gán đã liên kết với tài khoản khác.");
                }
                toLink.setUserId(userId);
                legacyMemberRepo.save(toLink);
            } else {
                legacyMemberRepo.save(new TripMember(trip.getId(), memberName, userId));
            }
        }
        if (!trip.getOwnerId().equals(userId)) {
            emitNotif(new DomainNotificationEvent(
                trip.getOwnerId(), userId, "INVITATION_ACCEPTED", "TRIP", "NORMAL",
                "Thành viên mới đã tham gia chuyến đi",
                memberName + " đã chấp nhận lời mời tham gia chuyến đi \"" + trip.getTitle() + "\".",
                "TRIP", String.valueOf(trip.getId()), "/app/trips/" + trip.getId(),
                "TRIP_JOIN:" + trip.getId() + ":" + userId + ":" + inv.getId(), null
            ));
        }
        return new CollaboratorDto(saved.getId(), userId, memberName, u != null ? u.getEmail() : "", saved.getRole(), saved.getStatus(), saved.getJoinedAt());
    }

    @Transactional
    public CollaboratorDto updateCollaboratorRole(Long userId, Long tripId, Long collaboratorId, UpdateCollaboratorRoleRequest req) {
        Trip t = authService.requireOwner(userId, tripId).trip();
        String role = req.role().strip().toUpperCase(Locale.ROOT);
        if (!"EDITOR".equals(role) && !"VIEWER".equals(role)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_ROLE", "Chỉ có thể gán quyền EDITOR hoặc VIEWER.");
        }
        TripCollaborator c = collabRepo.findById(collaboratorId)
            .filter(col -> col.getTripId().equals(tripId))
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "COLLABORATOR_NOT_FOUND", "Không tìm thấy thành viên."));
        if (c.getUserId().equals(t.getOwnerId())) {
            throw new BusinessException(HttpStatus.CONFLICT, "CANNOT_DEMOTE_OWNER", "Không thể thay đổi quyền của chủ sở hữu chuyến đi.");
        }
        c.setRole(role);
        collabRepo.save(c);
        if (!c.getUserId().equals(userId)) {
            emitNotif(new DomainNotificationEvent(
                c.getUserId(), userId, "MEMBER_ROLE_CHANGED", "TRIP", "NORMAL",
                "Vai trò trong chuyến đi đã thay đổi",
                "Vai trò của bạn trong chuyến đi \"" + t.getTitle() + "\" đã được cập nhật thành " + role + ".",
                "TRIP", String.valueOf(tripId), "/app/trips/" + tripId,
                null, null
            ));
        }
        UserAccount u = userRepo.findById(c.getUserId()).orElse(null);
        return new CollaboratorDto(c.getId(), c.getUserId(), u != null ? u.getName() : "", u != null ? u.getEmail() : "", c.getRole(), c.getStatus(), c.getJoinedAt());
    }

    @Transactional
    public void removeCollaborator(Long userId, Long tripId, Long collaboratorId) {
        removeCollaboratorWithNotice(userId, tripId, collaboratorId);
    }

    @Transactional
    public String removeCollaboratorWithNotice(Long userId, Long tripId, Long collaboratorId) {
        Trip t = authService.requireOwner(userId, tripId).trip();
        TripCollaborator c = collabRepo.findById(collaboratorId)
            .filter(col -> col.getTripId().equals(tripId))
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "COLLABORATOR_NOT_FOUND", "Không tìm thấy thành viên."));
        if (c.getUserId().equals(t.getOwnerId())) {
            throw new BusinessException(HttpStatus.CONFLICT, "CANNOT_REMOVE_OWNER", "Không thể xóa chủ sở hữu khiến chuyến đi không còn chủ.");
        }
        long remainingBalance = lookupNetBalanceIfHasExpenses(userId, tripId, c.getUserId());
        collabRepo.delete(c);
        // Note: TripMember row is intentionally preserved so financial history stays intact;
        // finance auth treats this member as a guest while collaborator is absent, and re-inviting re-attaches them.
        if (!c.getUserId().equals(userId)) {
            emitNotif(new DomainNotificationEvent(
                c.getUserId(), userId, "MEMBER_REMOVED", "TRIP", "NORMAL",
                "Bạn đã bị xóa khỏi chuyến đi",
                "Bạn không còn là thành viên của chuyến đi \"" + t.getTitle() + "\".",
                "TRIP", String.valueOf(tripId), "/app/trips",
                null, null
            ));
        }
        if (remainingBalance != 0L) {
            return "Đã xóa thành viên khỏi chuyến đi. Lưu ý: hồ sơ chia tiền được giữ lại dưới dạng khách vì vẫn còn công nợ "
                + String.format("%,d", remainingBalance) + " VND.";
        }
        return "Đã xóa thành viên khỏi chuyến đi.";
    }

    @Transactional
    public void leaveTrip(Long userId, Long tripId) {
        TripAuthorizationService.AuthorizedTrip auth = authService.requireView(userId, tripId);
        if ("OWNER".equals(auth.role())) {
            throw new BusinessException(HttpStatus.CONFLICT, "OWNER_CANNOT_LEAVE", "Chủ sở hữu không thể rời chuyến đi. Hãy lưu trữ (Archive) hoặc xóa chuyến đi.");
        }
        long remainingBalance = lookupNetBalanceIfHasExpenses(userId, tripId, userId);
        if (remainingBalance != 0L) {
            throw new BusinessException(
                HttpStatus.CONFLICT,
                "LEAVE_BLOCKED_OUTSTANDING_BALANCE",
                "Bạn không thể rời chuyến đi vì vẫn còn công nợ chưa thanh toán ("
                    + String.format("%,d", remainingBalance) + " VND). Vui lòng tất toán công nợ trước khi rời."
            );
        }
        collabRepo.findByTripIdAndUserId(tripId, userId).ifPresent(collabRepo::delete);
    }

    private long lookupNetBalanceIfHasExpenses(Long actorUserId, Long tripId, Long targetUserId) {
        if (financeService == null || financeExpenseRepo == null) return 0L;
        if (legacyMemberRepo.findByTripIdAndUserId(tripId, targetUserId).isEmpty()) return 0L;
        boolean hasActiveExpenses = !financeExpenseRepo
            .findByTripIdAndStatusOrderByExpenseDateDescIdDesc(tripId, "ACTIVE").isEmpty();
        if (!hasActiveExpenses) return 0L;
        var balances = financeService.getBalances(actorUserId, tripId);
        return balances.members().stream()
            .filter(m -> targetUserId.equals(m.linkedUserId()))
            .findFirst()
            .map(vn.tripmate.finance.dto.Phase06bFinanceDtos.MemberFinanceBalanceDto::netBalanceVnd)
            .orElse(0L);
    }

    // ==================== AI-T038: READ-ONLY SHARING (0 Credit) ====================

    @Transactional
    public ShareLinkResponse createShareLink(Long userId, Long tripId) {
        Trip t = authService.requireOwner(userId, tripId).trip();
        // Thu hồi token cũ trước khi tạo token mới để dễ kiểm soát
        for (TripShare old : shareRepo.findAllByTripIdAndActiveTrue(tripId)) {
            old.revoke();
            shareRepo.save(old);
        }
        String rawToken = authService.generateSecureToken();
        TripShare share = new TripShare(UUID.randomUUID().toString(), tripId, userId, authService.sha256Hex(rawToken));
        shareRepo.save(share);
        t.setVisibility("SHARED");
        tripRepo.save(t);
        return new ShareLinkResponse(share.getId(), tripId, rawToken, true, share.getCreatedAt());
    }

    @Transactional
    public void revokeShareLink(Long userId, Long tripId) {
        Trip t = authService.requireOwner(userId, tripId).trip();
        for (TripShare s : shareRepo.findAllByTripIdAndActiveTrue(tripId)) {
            s.revoke();
            shareRepo.save(s);
        }
        t.setVisibility("PRIVATE");
        tripRepo.save(t);
    }

    @Transactional(readOnly = true)
    public PublicSharedTripDto getPublicSharedTrip(String rawToken) {
        String hash = authService.sha256Hex(rawToken.strip());
        TripShare share = shareRepo.findByTokenHashAndActiveTrue(hash)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "SHARE_LINK_INVALID", "Liên kết chia sẻ không tồn tại hoặc đã bị thu hồi."));
        Trip t = tripRepo.findById(share.getTripId())
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "TRIP_NOT_FOUND", "Chuyến đi không còn tồn tại."));

        TripItineraryViewDto view = buildItineraryView(t, "VIEWER");
        List<PublicSharedDayDto> publicDays = view.days().stream()
            .map(d -> new PublicSharedDayDto(
                d.dayNumber(), d.date(), d.title(),
                d.activities().stream().map(a -> new PublicSharedActivityDto(
                    a.startTime(), a.endTime(), a.title(), a.category(), a.placeName(), a.estimatedCostVnd()
                )).toList()
            )).toList();

        // ZERO private info: no ownerId, no emails, no phone numbers, no private notes!
        return new PublicSharedTripDto(
            t.getTitle(), t.getDescription(), t.getDestination(),
            t.getStartDate(), t.getEndDate(),
            (int) (ChronoUnit.DAYS.between(t.getStartDate(), t.getEndDate()) + 1),
            t.getTravelerCount(), t.getTravelStyle(), t.getBudgetVnd(), t.getCurrency(),
            publicDays
        );
    }

    // ==================== AI-T039: AI INTEGRATION INTO ACTIVE TRIP (1 Credit to requester) ====================

    public ActiveTripAiSuggestResponse suggestActiveTripActivity(Long userId, Long tripId, ActiveTripAiSuggestRequest req) {
        TripAuthorizationService.AuthorizedTrip auth = authService.requireEdit(userId, tripId);
        Trip t = auth.trip();
        TripActivity target = activityRepo.findByIdAndTripId(req.activityId(), tripId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "ACTIVITY_NOT_FOUND", "Không tìm thấy hoạt động."));
        if (target.isLocked()) {
            throw new BusinessException(HttpStatus.CONFLICT, "ACTIVITY_LOCKED", "Hoạt động đang bị khóa. Hãy mở khóa trước khi nhờ AI đề xuất.");
        }

        // Trừ 1 AI Credit của CHÍNH người gọi (không trừ Credit của Owner cho Editor!)
        int creditCost = AiUsageService.CUSTOMIZATION_AI_CREDIT_COST;
        String chargeRef = "tripsug:" + tripId + ":" + req.activityId() + ":" + UUID.randomUUID();
        boolean creditReserved = false;
        try {
            int creditsAfter = aiUsageService.reserveCreditOrThrow(userId, creditCost, chargeRef);
            creditReserved = true;
            int dayNum = (int) (ChronoUnit.DAYS.between(t.getStartDate(), target.getActivityDate()) + 1);
            AiItineraryActivityDto currentDto = new AiItineraryActivityDto(
                String.valueOf(target.getId()), target.getTitle(), target.getCategory(), target.getNote(),
                target.getPlace(), target.getAddress(), null, null, target.getStartTime(), target.getEndTime(),
                target.getDurationMinutes(), target.getEstimatedCostVnd(), target.getCostBasis(),
                target.getTransportation(), null, "", target.getNote(), "UNVERIFIED", List.of(), target.isLocked()
            );
            long totalActs = activityRepo.findAllByTripIdOrderByActivityDateAscStartTimeAscIdAsc(tripId)
                .stream().mapToLong(TripActivity::getEstimatedCostVnd).sum();
            long remaining = Math.max(0L, t.getBudgetVnd() - totalActs);

            String sys = promptBuilder.buildActivityReplacementSystemInstructions();
            String usr = promptBuilder.buildActivityReplacementUserPrompt(
                t.getDestination(), dayNum, target.getActivityDate().toString(),
                currentDto, null, null, remaining, req.reason(), req.customInstruction(), null
            );
            LlmCompletionResult llm = llmClient.generateJson(sys, usr);
            List<ActivitySuggestionItem> suggestions = itineraryValidator.parseActivitySuggestions(llm.rawContent(), currentDto);
            return new ActiveTripAiSuggestResponse(tripId, target.getId(), t.getVersionNumber(), suggestions, creditsAfter);
        } catch (BusinessException ex) {
            if (creditReserved) aiUsageService.refundCredit(userId, creditCost, chargeRef);
            throw ex;
        } catch (Exception ex) {
            if (creditReserved) aiUsageService.refundCredit(userId, creditCost, chargeRef);
            throw new BusinessException(HttpStatus.BAD_GATEWAY, "AI_SUGGESTION_INVALID", "AI chưa tạo được đề xuất hợp lệ. Đã hoàn lại 1 AI Credit.");
        }
    }

    // ==================== HELPERS ====================

    private TripWorkspaceSummaryDto toWorkspaceSummary(Trip t, String role) {
        List<TripActivity> acts = activityRepo.findAllByTripIdOrderByActivityDateAscStartTimeAscIdAsc(t.getId());
        long actSum = acts.stream().mapToLong(TripActivity::getEstimatedCostVnd).sum();
        int collabCount = Math.max(1, (int) collabRepo.countByTripId(t.getId()));
        int days = (int) (ChronoUnit.DAYS.between(t.getStartDate(), t.getEndDate()) + 1);
        return new TripWorkspaceSummaryDto(
            t.getId(), t.getTitle(), t.getDescription(), t.getDepartureLocation(), t.getDestination(),
            t.getStartDate(), t.getEndDate(), days, t.getTravelerCount(), t.getBudgetVnd(), actSum,
            t.getCurrency(), t.getCoverImageUrl(), t.getTravelStyle(), t.getStatus(), t.getVisibility(),
            t.getSourceType(), t.getSourceAiItineraryId(), role, collabCount, acts.size(),
            t.getVersionNumber(), t.getCreatedAt(), t.getUpdatedAt()
        );
    }

    private TripItineraryViewDto buildItineraryView(Trip t, String role) {
        List<TripDay> savedDays = dayRepo.findAllByTripIdOrderByDayNumberAsc(t.getId());
        List<TripActivity> allActs = activityRepo.findAllByTripIdOrderByActivityDateAscStartTimeAscIdAsc(t.getId());

        Map<LocalDate, List<TripActivity>> byDate = new LinkedHashMap<>();
        Map<String, Long> categoryMap = new LinkedHashMap<>();
        long totalActsCost = 0L;
        for (TripActivity a : allActs) {
            byDate.computeIfAbsent(a.getActivityDate(), k -> new ArrayList<>()).add(a);
            categoryMap.merge(a.getCategory(), a.getEstimatedCostVnd(), Long::sum);
            totalActsCost += a.getEstimatedCostVnd();
        }

        int totalDays = (int) (ChronoUnit.DAYS.between(t.getStartDate(), t.getEndDate()) + 1);
        List<TripDayViewDto> dayViews = new ArrayList<>();
        for (int i = 0; i < totalDays; i++) {
            int dayNum = i + 1;
            LocalDate d = t.getStartDate().plusDays(i);
            TripDay meta = savedDays.stream().filter(sd -> sd.getDayNumber() == dayNum).findFirst().orElse(null);
            List<TripActivity> dayActs = byDate.getOrDefault(d, List.of()).stream()
                .sorted(Comparator.comparingInt(TripActivity::getDisplayOrder).thenComparing(TripActivity::getStartTime))
                .toList();
            long daySum = dayActs.stream().mapToLong(TripActivity::getEstimatedCostVnd).sum();
            List<TripActivityItemDto> actDtos = dayActs.stream().map(a -> new TripActivityItemDto(
                a.getId(), a.getActivityDate(), a.getStartTime(), a.getEndTime(), a.getDurationMinutes(),
                a.getTitle(), a.getCategory(), a.getPlace(), a.getAddress(), a.getEstimatedCostVnd(),
                a.getCostBasis(), a.getTransportation(), a.getNote(), a.getDisplayOrder(),
                a.isLocked(), a.getStatus(), a.getSourceAiActivityId()
            )).toList();
            dayViews.add(new TripDayViewDto(
                dayNum, d,
                meta != null ? meta.getTitle() : "Ngày " + dayNum + " tại " + t.getDestination(),
                meta != null ? meta.getDescription() : "",
                daySum, actDtos
            ));
        }

        boolean hasActiveShare = !shareRepo.findAllByTripIdAndActiveTrue(t.getId()).isEmpty();
        return new TripItineraryViewDto(
            toWorkspaceSummary(t, role),
            dayViews,
            totalActsCost,
            t.getBudgetVnd() - totalActsCost,
            categoryMap,
            hasActiveShare
        );
    }

    private ItineraryValidationService.ValidatedItinerary readAiPayload(AiItinerary ai) {
        try {
            return objectMapper.readValue(ai.getItineraryPayloadJson(), ItineraryValidationService.ValidatedItinerary.class);
        } catch (Exception e) {
            throw new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, "AI_ITINERARY_CORRUPTED", "Không thể đọc dữ liệu lịch trình AI.");
        }
    }

    private String resolveMemberName(Long userId) {
        String name = userRepo.findById(userId)
            .map(UserAccount::getName)
            .filter(TripManagementService::hasText)
            .orElse("Bạn");
        return truncateMemberName(name);
    }

    private static String truncateMemberName(String name) {
        String clean = hasText(name) ? name.strip() : "Thành viên";
        return clean.length() > 60 ? clean.substring(0, 60) : clean;
    }

    private static boolean hasText(String s) { return s != null && !s.isBlank(); }
    private static String truncate(String s, int max) {
        if (s == null) return "";
        String clean = s.strip();
        return clean.length() > max ? clean.substring(0, max) : clean;
    }
    private static String safeTime(String t, String fallback) {
        if (t == null || t.isBlank()) return fallback;
        String s = t.strip();
        if (s.matches("^\\d:\\d{2}$")) s = "0" + s;
        return s.matches("^([01]\\d|2[0-3]):[0-5]\\d$") ? s : fallback;
    }
    private static String normalizeIdem(String key) {
        if (key == null || key.isBlank()) return null;
        String clean = key.strip();
        return clean.length() > 80 ? clean.substring(0, 80) : clean;
    }
}
