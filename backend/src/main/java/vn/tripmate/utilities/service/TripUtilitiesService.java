package vn.tripmate.utilities.service;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.tripmate.ai.provider.LlmClient;
import vn.tripmate.ai.provider.LlmCompletionResult;
import vn.tripmate.ai.service.AiUsageService;
import vn.tripmate.checklist.ChecklistItem;
import vn.tripmate.checklist.ChecklistRepository;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.itinerary.ActivityRepository;
import vn.tripmate.itinerary.TripActivity;
import vn.tripmate.member.MemberRepository;
import vn.tripmate.member.TripMember;
import vn.tripmate.stay.Stay;
import vn.tripmate.stay.StayRepository;
import vn.tripmate.trip.Trip;
import vn.tripmate.trip.service.TripAuthorizationService;
import vn.tripmate.trip.service.TripAuthorizationService.AuthorizedTrip;
import vn.tripmate.utilities.dto.Phase06cDtos;
import vn.tripmate.utilities.dto.Phase06cDtos.*;
import vn.tripmate.utilities.entity.TripNote;
import vn.tripmate.utilities.entity.TripTask;
import vn.tripmate.utilities.repository.TripNoteRepository;
import vn.tripmate.utilities.repository.TripTaskRepository;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class TripUtilitiesService {
    private static final int AI_CHECKLIST_CREDIT_COST = 1;
    private static final int MAX_AI_SUGGESTIONS = 25;
    private static final String WEATHER_DISCLAIMER =
        "TripMate AI chưa kết nối Weather API thời gian thực. Các gợi ý trang phục/vật dụng dựa trên đặc điểm chung của điểm đến; vui lòng kiểm tra dự báo thời tiết trước ngày khởi hành.";

    private final TripAuthorizationService auth;
    private final ChecklistRepository checklistRepo;
    private final TripTaskRepository taskRepo;
    private final TripNoteRepository noteRepo;
    private final MemberRepository memberRepo;
    private final ActivityRepository activityRepo;
    private final StayRepository stayRepo;
    private final AiUsageService aiUsageService;
    private final LlmClient llmClient;
    private final NotificationService notificationService;
    private final ObjectMapper objectMapper;

    public TripUtilitiesService(
        TripAuthorizationService auth,
        ChecklistRepository checklistRepo,
        TripTaskRepository taskRepo,
        TripNoteRepository noteRepo,
        MemberRepository memberRepo,
        ActivityRepository activityRepo,
        StayRepository stayRepo,
        AiUsageService aiUsageService,
        LlmClient llmClient,
        NotificationService notificationService,
        ObjectMapper objectMapper
    ) {
        this.auth = auth;
        this.checklistRepo = checklistRepo;
        this.taskRepo = taskRepo;
        this.noteRepo = noteRepo;
        this.memberRepo = memberRepo;
        this.activityRepo = activityRepo;
        this.stayRepo = stayRepo;
        this.aiUsageService = aiUsageService;
        this.llmClient = llmClient;
        this.notificationService = notificationService;
        this.objectMapper = objectMapper;
    }

    // ==================== T073: CHECKLIST CRUD & PROGRESS ====================

    @Transactional(readOnly = true)
    public ChecklistBoardDto getChecklist(Long userId, Long tripId, String q, String category, Boolean completed, String visibility) {
        auth.requireView(userId, tripId);
        Map<Long, TripMember> members = loadMemberMap(tripId);
        List<ChecklistItem> visible = checklistRepo.findAllByTripIdOrderByIdAsc(tripId).stream()
            .filter(i -> isChecklistItemVisibleTo(i, userId))
            .toList();

        ChecklistProgressDto progress = computeProgress(visible);

        String qNorm = (q != null && !q.isBlank()) ? q.trim().toLowerCase(Locale.ROOT) : null;
        String catNorm = (category != null && !category.isBlank()) ? category.trim() : null;
        String visNorm = (visibility != null && !visibility.isBlank()) ? visibility.trim().toUpperCase(Locale.ROOT) : null;

        List<ChecklistItemFullDto> filtered = visible.stream()
            .filter(i -> qNorm == null || (i.getTitle() + " " + Objects.toString(i.getDescription(), "")).toLowerCase(Locale.ROOT).contains(qNorm))
            .filter(i -> catNorm == null || catNorm.equalsIgnoreCase(i.getCategory()))
            .filter(i -> completed == null || i.isDone() == completed)
            .filter(i -> visNorm == null || visNorm.equalsIgnoreCase(i.getVisibility()))
            .sorted(Comparator.comparingInt(ChecklistItem::getDisplayOrder).thenComparing(ChecklistItem::getId))
            .map(i -> toChecklistDto(i, members))
            .toList();

        return new ChecklistBoardDto(tripId, progress, filtered, Phase06cDtos.CHECKLIST_CATEGORIES);
    }

    @Transactional
    public ChecklistItemFullDto addChecklistItem(Long userId, Long tripId, ChecklistItemCreateRequest req) {
        String vis = normalizeVisibility(req.visibility(), "SHARED");
        if ("PERSONAL".equals(vis)) {
            auth.requireView(userId, tripId);
        } else {
            auth.requireEdit(userId, tripId);
        }
        Map<Long, TripMember> members = loadMemberMap(tripId);
        validateAssignedMember(req.assignedMemberId(), members);

        ChecklistItem item = checklistRepo.save(new ChecklistItem(
            tripId,
            req.title().trim(),
            sanitize(req.description(), 400),
            normalizeChecklistCategory(req.category()),
            req.quantity() != null ? req.quantity() : 1,
            normalizeChecklistPriority(req.priority()),
            req.assignedMemberId(),
            vis,
            "MANUAL",
            req.displayOrder() != null ? req.displayOrder() : 0,
            userId
        ));
        return toChecklistDto(item, members);
    }

    @Transactional
    public ChecklistItemFullDto updateChecklistItem(Long userId, Long tripId, Long itemId, ChecklistItemPatchRequest req) {
        ChecklistItem item = checklistRepo.findByIdAndTripId(itemId, tripId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "CHECKLIST_ITEM_NOT_FOUND", "Không tìm thấy vật dụng trong checklist."));
        enforceChecklistWriteAccess(userId, tripId, item);

        Map<Long, TripMember> members = loadMemberMap(tripId);
        validateAssignedMember(req.assignedMemberId(), members);

        item.updateFull(
            req.title(),
            req.description(),
            req.category() != null ? normalizeChecklistCategory(req.category()) : null,
            req.quantity(),
            req.priority() != null ? normalizeChecklistPriority(req.priority()) : null,
            req.completed(),
            req.assignedMemberId(),
            req.visibility() != null ? normalizeVisibility(req.visibility(), item.getVisibility()) : null,
            req.displayOrder()
        );
        return toChecklistDto(checklistRepo.save(item), members);
    }

    @Transactional
    public ChecklistItemFullDto toggleChecklistItem(Long userId, Long tripId, Long itemId) {
        ChecklistItem item = checklistRepo.findByIdAndTripId(itemId, tripId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "CHECKLIST_ITEM_NOT_FOUND", "Không tìm thấy vật dụng trong checklist."));
        enforceChecklistWriteAccess(userId, tripId, item);
        item.toggleDone();
        return toChecklistDto(checklistRepo.save(item), loadMemberMap(tripId));
    }

    @Transactional
    public void deleteChecklistItem(Long userId, Long tripId, Long itemId) {
        ChecklistItem item = checklistRepo.findByIdAndTripId(itemId, tripId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "CHECKLIST_ITEM_NOT_FOUND", "Không tìm thấy vật dụng trong checklist."));
        enforceChecklistWriteAccess(userId, tripId, item);
        checklistRepo.delete(item);
    }

    @Transactional
    public ApplyChecklistSuggestionsResponse copyChecklistFromTrip(Long userId, Long targetTripId, Long sourceTripId) {
        auth.requireEdit(userId, targetTripId);
        auth.requireView(userId, sourceTripId);

        Set<String> existingTitles = checklistRepo.findAllByTripIdOrderByIdAsc(targetTripId).stream()
            .filter(i -> isChecklistItemVisibleTo(i, userId))
            .map(i -> i.getTitle().trim().toLowerCase(Locale.ROOT))
            .collect(Collectors.toSet());

        int added = 0;
        int skipped = 0;
        for (ChecklistItem src : checklistRepo.findAllByTripIdOrderByIdAsc(sourceTripId)) {
            if (!isChecklistItemVisibleTo(src, userId)) continue;
            String key = src.getTitle().trim().toLowerCase(Locale.ROOT);
            if (existingTitles.contains(key)) {
                skipped++;
                continue;
            }
            checklistRepo.save(new ChecklistItem(
                targetTripId, src.getTitle(), src.getDescription(), src.getCategory(), src.getQuantity(),
                src.getPriority(), null, src.getVisibility(), "TEMPLATE", src.getDisplayOrder(), userId
            ));
            existingTitles.add(key);
            added++;
        }
        return new ApplyChecklistSuggestionsResponse(added, skipped, getChecklist(userId, targetTripId, null, null, null, null));
    }

    // ==================== T074: AI SMART PACKING CHECKLIST ====================

    @Transactional
    public AiChecklistSuggestResponse generateAiChecklistSuggestions(Long userId, Long tripId, AiChecklistSuggestRequest req) {
        AuthorizedTrip at = auth.requireEdit(userId, tripId);
        Trip trip = at.trip();

        String chargeRef = "chkai:" + tripId + ":" + UUID.randomUUID();
        boolean creditReserved = false;
        try {
            int remainingAfterReserve = aiUsageService.reserveCreditOrThrow(userId, AI_CHECKLIST_CREDIT_COST, chargeRef);
            creditReserved = true;
            List<TripActivity> activities = activityRepo.findAllByTripIdOrderByActivityDateAscStartTimeAscIdAsc(tripId);
            List<ChecklistItem> existing = checklistRepo.findAllByTripIdOrderByIdAsc(tripId).stream()
                .filter(i -> isChecklistItemVisibleTo(i, userId))
                .toList();
            Set<String> existingNorm = existing.stream()
                .map(i -> i.getTitle().trim().toLowerCase(Locale.ROOT))
                .collect(Collectors.toSet());

            long days = Math.max(1L, ChronoUnit.DAYS.between(trip.getStartDate(), trip.getEndDate()) + 1);
            String actSummary = activities.stream().limit(12)
                .map(a -> a.getTitle() + " (" + a.getCategory() + ")")
                .collect(Collectors.joining(", "));
            String existingList = existing.stream().limit(25).map(ChecklistItem::getTitle).collect(Collectors.joining(", "));

            String systemInstruction = """
                Bạn là trợ lý chuẩn bị hành lý du lịch của TripMate AI.
                Chỉ trả về JSON hợp lệ theo định dạng:
                {"items":[{"title":"...","category":"...","quantity":1,"priority":"ESSENTIAL|RECOMMENDED|OPTIONAL","reason":"...","optional":false,"warning":null}]}
                Quy tắc bắt buộc:
                - Tối đa 15 vật dụng thiết thực, bằng tiếng Việt.
                - Không bịa dự báo thời tiết thực tế; không kê đơn thuốc hay liều lượng y tế.
                - Danh mục phải thuộc: Giấy tờ cá nhân, Quần áo, Đồ vệ sinh cá nhân, Thiết bị điện tử, Sạc và phụ kiện, Đồ dùng y tế, Đồ ăn và nước uống, Đồ dùng trẻ em, Đồ dùng ngoài trời, Đồ dùng đi biển, Đồ dùng thời tiết lạnh, Vật dụng khác.
                """;
            String userPrompt = String.format(
                "Điểm đến: %s | Số ngày: %d | Số người: %d | Phong cách: %s | Trẻ em: %s | Phương tiện: %s | Lưu trú: %s | Hoạt động: %s | Yêu cầu thêm: %s | Đã có sẵn: %s",
                trip.getDestination(), days, trip.getTravelerCount(),
                Objects.toString(trip.getTravelStyle(), "Linh hoạt"),
                Boolean.TRUE.equals(req.travelingWithChildren()) ? "Có" : "Không",
                Objects.toString(req.transportMode(), "Chưa rõ"),
                Objects.toString(req.accommodationType(), "Chưa rõ"),
                actSummary.isEmpty() ? "Chưa có" : actSummary,
                Objects.toString(req.extraRequirements(), "Không có"),
                existingList.isEmpty() ? "Chưa có" : existingList
            );

            LlmCompletionResult llm = llmClient.generateJson(systemInstruction, userPrompt);
            List<AiChecklistSuggestionItem> parsed = parseAiChecklistJson(llm.rawContent(), existingNorm);
            if (parsed.isEmpty()) {
                throw new BusinessException(HttpStatus.BAD_GATEWAY, "AI_CHECKLIST_EMPTY", "AI chưa tạo được danh sách gợi ý hành lý hợp lệ.");
            }
            return new AiChecklistSuggestResponse(tripId, AI_CHECKLIST_CREDIT_COST, remainingAfterReserve, WEATHER_DISCLAIMER, parsed);
        } catch (RuntimeException ex) {
            if (creditReserved) aiUsageService.refundCredit(userId, AI_CHECKLIST_CREDIT_COST, chargeRef);
            throw ex;
        }
    }

    @Transactional
    public ApplyChecklistSuggestionsResponse applyAiChecklistSuggestions(Long userId, Long tripId, ApplyChecklistSuggestionsRequest req) {
        String vis = normalizeVisibility(req.visibility(), "SHARED");
        if ("PERSONAL".equals(vis)) {
            auth.requireView(userId, tripId);
        } else {
            auth.requireEdit(userId, tripId);
        }

        Set<String> existingNorm = checklistRepo.findAllByTripIdOrderByIdAsc(tripId).stream()
            .filter(i -> isChecklistItemVisibleTo(i, userId))
            .map(i -> i.getTitle().trim().toLowerCase(Locale.ROOT))
            .collect(Collectors.toSet());

        int added = 0;
        int skipped = 0;
        for (ChecklistItemCreateRequest item : req.items()) {
            String key = item.title().trim().toLowerCase(Locale.ROOT);
            if (existingNorm.contains(key)) {
                skipped++;
                continue;
            }
            checklistRepo.save(new ChecklistItem(
                tripId,
                item.title().trim(),
                sanitize(item.description(), 400),
                normalizeChecklistCategory(item.category()),
                item.quantity() != null ? item.quantity() : 1,
                normalizeChecklistPriority(item.priority()),
                null,
                vis,
                "AI_GENERATED",
                added,
                userId
            ));
            existingNorm.add(key);
            added++;
        }
        return new ApplyChecklistSuggestionsResponse(added, skipped, getChecklist(userId, tripId, null, null, null, null));
    }

    // ==================== T075: TRIP TASKS ====================

    @Transactional(readOnly = true)
    public List<TripTaskDto> listTasks(Long userId, Long tripId, Long assignedMemberId, String status, LocalDate dueBefore) {
        auth.requireView(userId, tripId);
        Map<Long, TripMember> members = loadMemberMap(tripId);
        String stNorm = (status != null && !status.isBlank()) ? status.trim().toUpperCase(Locale.ROOT) : null;
        return taskRepo.findAllByTripIdOrderByDueDateAscIdAsc(tripId).stream()
            .filter(t -> assignedMemberId == null || assignedMemberId.equals(t.getAssignedMemberId()))
            .filter(t -> stNorm == null || stNorm.equals(t.getStatus()))
            .filter(t -> dueBefore == null || (t.getDueDate() != null && !t.getDueDate().isAfter(dueBefore)))
            .map(t -> toTaskDto(t, members))
            .toList();
    }

    @Transactional
    public TripTaskDto createTask(Long userId, Long tripId, TripTaskUpsertRequest req) {
        auth.requireEdit(userId, tripId);
        Map<Long, TripMember> members = loadMemberMap(tripId);
        validateAssignedMember(req.assignedMemberId(), members);

        TripTask task = taskRepo.save(new TripTask(
            tripId,
            req.title().trim(),
            sanitize(req.description(), 2000),
            req.assignedMemberId(),
            normalizeTaskPriority(req.priority()),
            normalizeTaskStatus(req.status()),
            req.dueDate(),
            userId
        ));

        if (task.getAssignedMemberId() != null) {
            TripMember assigned = members.get(task.getAssignedMemberId());
            if (assigned != null && assigned.getUserId() != null) {
                notificationService.createIfNotDuplicate(
                    assigned.getUserId(),
                    "TASK_ASSIGNED",
                    "Bạn được giao công việc mới",
                    "Công việc: " + task.getTitle(),
                    "TRIP", String.valueOf(tripId),
                    "TASK_ASSIGN:" + task.getId() + ":" + assigned.getUserId()
                );
            }
        }
        return toTaskDto(task, members);
    }

    @Transactional
    public TripTaskDto updateTask(Long userId, Long tripId, Long taskId, TripTaskUpsertRequest req) {
        auth.requireEdit(userId, tripId);
        TripTask task = taskRepo.findByIdAndTripId(taskId, tripId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "TASK_NOT_FOUND", "Không tìm thấy công việc."));
        Map<Long, TripMember> members = loadMemberMap(tripId);
        validateAssignedMember(req.assignedMemberId(), members);

        task.update(
            req.title(),
            sanitize(req.description(), 2000),
            req.assignedMemberId(),
            req.priority() != null ? normalizeTaskPriority(req.priority()) : null,
            req.status() != null ? normalizeTaskStatus(req.status()) : null,
            req.dueDate()
        );
        return toTaskDto(taskRepo.save(task), members);
    }

    @Transactional
    public void deleteTask(Long userId, Long tripId, Long taskId) {
        auth.requireEdit(userId, tripId);
        TripTask task = taskRepo.findByIdAndTripId(taskId, tripId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "TASK_NOT_FOUND", "Không tìm thấy công việc."));
        taskRepo.delete(task);
    }

    // ==================== T076: TRIP NOTES ====================

    @Transactional(readOnly = true)
    public List<TripNoteDto> listNotes(Long userId, Long tripId, String q, String visibility) {
        auth.requireView(userId, tripId);
        String qNorm = (q != null && !q.isBlank()) ? q.trim().toLowerCase(Locale.ROOT) : null;
        String visNorm = (visibility != null && !visibility.isBlank()) ? visibility.trim().toUpperCase(Locale.ROOT) : null;

        return noteRepo.findAllByTripIdOrderByPinnedDescUpdatedAtDescIdDesc(tripId).stream()
            .filter(n -> isNoteVisibleTo(n, userId))
            .filter(n -> visNorm == null || visNorm.equals(n.getVisibility()))
            .filter(n -> qNorm == null || (n.getTitle() + " " + n.getContent()).toLowerCase(Locale.ROOT).contains(qNorm))
            .map(this::toNoteDto)
            .toList();
    }

    @Transactional
    public TripNoteDto createNote(Long userId, Long tripId, TripNoteUpsertRequest req) {
        String vis = normalizeVisibility(req.visibility(), "SHARED");
        if ("PERSONAL".equals(vis)) {
            auth.requireView(userId, tripId);
        } else {
            auth.requireEdit(userId, tripId);
        }
        TripNote note = noteRepo.save(new TripNote(
            tripId,
            req.title().trim(),
            req.content().trim(),
            vis,
            Boolean.TRUE.equals(req.pinned()),
            userId
        ));
        return toNoteDto(note);
    }

    @Transactional
    public TripNoteDto updateNote(Long userId, Long tripId, Long noteId, TripNoteUpsertRequest req) {
        TripNote note = noteRepo.findByIdAndTripId(noteId, tripId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "NOTE_NOT_FOUND", "Không tìm thấy ghi chú."));
        enforceNoteWriteAccess(userId, tripId, note);
        note.update(
            req.title(),
            req.content(),
            req.visibility() != null ? normalizeVisibility(req.visibility(), note.getVisibility()) : null,
            req.pinned()
        );
        return toNoteDto(noteRepo.save(note));
    }

    @Transactional
    public void deleteNote(Long userId, Long tripId, Long noteId) {
        TripNote note = noteRepo.findByIdAndTripId(noteId, tripId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "NOTE_NOT_FOUND", "Không tìm thấy ghi chú."));
        enforceNoteWriteAccess(userId, tripId, note);
        noteRepo.delete(note);
    }

    // ==================== T078: PRIVACY-SAFE ITINERARY EXPORT PREVIEW ====================

    @Transactional(readOnly = true)
    public TripExportPreviewDto getExportPreview(Long userId, Long tripId, boolean includeSharedNotes) {
        AuthorizedTrip at = auth.requireView(userId, tripId);
        Trip t = at.trip();

        List<ExportActivityDto> activities = activityRepo.findAllByTripIdOrderByActivityDateAscStartTimeAscIdAsc(tripId).stream()
            .map(a -> new ExportActivityDto(
                a.getActivityDate(), a.getStartTime(), a.getEndTime(), a.getTitle(),
                a.getCategory(), a.getPlace(), a.getEstimatedCostVnd(), a.getNote()
            )).toList();

        long estTotal = activities.stream().mapToLong(ExportActivityDto::estimatedCostVnd).sum();

        // Strictly omit booking codes/confirmation references & financial debts!
        List<ExportAccommodationDto> stays = stayRepo.findAllByTrip_IdOrderByCheckInAscIdAsc(tripId).stream()
            .map(s -> new ExportAccommodationDto(s.getName(), s.getAddress(), s.getCheckIn(), s.getCheckOut(), s.getProvider()))
            .toList();

        // Strictly omit PERSONAL notes!
        List<String> sharedNotes = includeSharedNotes
            ? noteRepo.findAllByTripIdOrderByPinnedDescUpdatedAtDescIdDesc(tripId).stream()
                .filter(n -> "SHARED".equals(n.getVisibility()))
                .map(n -> n.getTitle() + ": " + n.getContent())
                .toList()
            : List.of();

        return new TripExportPreviewDto(
            t.getId(), t.getTitle(), t.getDestination(), t.getStartDate(), t.getEndDate(),
            t.getTravelerCount(), t.getDescription(), t.getBudgetVnd(), estTotal, t.getCurrency(),
            activities, stays, sharedNotes,
            "Chi phí hiển thị trong bản xuất là chi phí DỰ KIẾN của lịch trình, không phải chi tiêu thực tế hay công nợ nhóm.",
            "Một số địa điểm, giờ mở cửa hoặc giá vé có thể thay đổi theo thời điểm thực tế — vui lòng kiểm tra lại trước chuyến đi.",
            "Bản xuất đã tự động loại bỏ: ghi chú riêng tư, checklist cá nhân, mã đặt phòng, email thành viên và công nợ tài chính."
        );
    }

    // ==================== HELPERS ====================

    private List<AiChecklistSuggestionItem> parseAiChecklistJson(String rawText, Set<String> existingNorm) {
        try {
            String cleaned = rawText.trim();
            if (cleaned.startsWith("```")) {
                int firstNl = cleaned.indexOf('\n');
                int lastFence = cleaned.lastIndexOf("```");
                if (firstNl > 0 && lastFence > firstNl) {
                    cleaned = cleaned.substring(firstNl + 1, lastFence).trim();
                }
            }
            JsonNode root = objectMapper.readTree(cleaned);
            JsonNode arr = root.has("items") ? root.get("items") : root;
            if (!arr.isArray()) return List.of();

            List<AiChecklistSuggestionItem> out = new ArrayList<>();
            Set<String> seen = new HashSet<>();
            for (JsonNode n : arr) {
                if (out.size() >= MAX_AI_SUGGESTIONS) break;
                String title = n.path("title").asText("").trim();
                if (title.isEmpty()) continue;
                String key = title.toLowerCase(Locale.ROOT);
                if (!seen.add(key)) continue;

                String cat = normalizeChecklistCategory(n.path("category").asText("Vật dụng khác"));
                int qty = Math.max(1, Math.min(99, n.path("quantity").asInt(1)));
                String prio = normalizeChecklistPriority(n.path("priority").asText("RECOMMENDED"));
                String reason = sanitize(n.path("reason").asText(""), 300);
                boolean opt = n.path("optional").asBoolean("OPTIONAL".equals(prio));
                String warn = n.hasNonNull("warning") ? sanitize(n.path("warning").asText(""), 250) : null;
                out.add(new AiChecklistSuggestionItem(title, cat, qty, prio, reason, opt, warn, existingNorm.contains(key)));
            }
            return out;
        } catch (Exception ex) {
            return List.of();
        }
    }

    private ChecklistProgressDto computeProgress(List<ChecklistItem> items) {
        int total = items.size();
        int done = (int) items.stream().filter(ChecklistItem::isDone).count();
        int rem = total - done;
        int pct = total == 0 ? 0 : Math.round((done * 100.0f) / total);
        int essentialRem = (int) items.stream()
            .filter(i -> !i.isDone() && "ESSENTIAL".equalsIgnoreCase(i.getPriority()))
            .count();
        return new ChecklistProgressDto(total, done, rem, pct, essentialRem);
    }

    private boolean isChecklistItemVisibleTo(ChecklistItem item, Long userId) {
        if ("PERSONAL".equalsIgnoreCase(item.getVisibility())) {
            return userId.equals(item.getCreatedByUserId());
        }
        return true;
    }

    private void enforceChecklistWriteAccess(Long userId, Long tripId, ChecklistItem item) {
        if ("PERSONAL".equalsIgnoreCase(item.getVisibility())) {
            auth.requireView(userId, tripId);
            if (!userId.equals(item.getCreatedByUserId())) {
                throw new BusinessException(HttpStatus.FORBIDDEN, "PERSONAL_ITEM_FORBIDDEN", "Bạn không có quyền truy cập mục checklist cá nhân của người khác.");
            }
        } else {
            auth.requireEdit(userId, tripId);
        }
    }

    private boolean isNoteVisibleTo(TripNote note, Long userId) {
        if ("PERSONAL".equalsIgnoreCase(note.getVisibility())) {
            return userId.equals(note.getCreatedByUserId());
        }
        return true;
    }

    private void enforceNoteWriteAccess(Long userId, Long tripId, TripNote note) {
        if ("PERSONAL".equalsIgnoreCase(note.getVisibility())) {
            auth.requireView(userId, tripId);
            if (!userId.equals(note.getCreatedByUserId())) {
                throw new BusinessException(HttpStatus.FORBIDDEN, "PERSONAL_NOTE_FORBIDDEN", "Bạn không có quyền truy cập ghi chú cá nhân của người khác.");
            }
        } else {
            auth.requireEdit(userId, tripId);
        }
    }

    private Map<Long, TripMember> loadMemberMap(Long tripId) {
        Map<Long, TripMember> map = new LinkedHashMap<>();
        for (TripMember m : memberRepo.findAllByTripIdOrderByIdAsc(tripId)) {
            map.put(m.getId(), m);
        }
        return map;
    }

    private void validateAssignedMember(Long memberId, Map<Long, TripMember> members) {
        if (memberId != null && !members.containsKey(memberId)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_ASSIGNED_MEMBER", "Người được phân công không thuộc danh sách thành viên chuyến đi.");
        }
    }

    private String normalizeChecklistCategory(String raw) {
        if (raw == null || raw.isBlank()) return "Vật dụng khác";
        String t = raw.trim();
        for (String c : Phase06cDtos.CHECKLIST_CATEGORIES) {
            if (c.equalsIgnoreCase(t)) return c;
        }
        return "Vật dụng khác";
    }

    private String normalizeChecklistPriority(String raw) {
        if (raw == null || raw.isBlank()) return "RECOMMENDED";
        String p = raw.trim().toUpperCase(Locale.ROOT);
        return Phase06cDtos.CHECKLIST_PRIORITIES.contains(p) ? p : "RECOMMENDED";
    }

    private String normalizeTaskPriority(String raw) {
        if (raw == null || raw.isBlank()) return "MEDIUM";
        String p = raw.trim().toUpperCase(Locale.ROOT);
        if (!Phase06cDtos.TASK_PRIORITIES.contains(p)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_TASK_PRIORITY", "Mức ưu tiên công việc không hợp lệ: " + raw);
        }
        return p;
    }

    private String normalizeTaskStatus(String raw) {
        if (raw == null || raw.isBlank()) return "TODO";
        String s = raw.trim().toUpperCase(Locale.ROOT);
        if (!Phase06cDtos.TASK_STATUSES.contains(s)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_TASK_STATUS", "Trạng thái công việc không hợp lệ: " + raw);
        }
        return s;
    }

    private String normalizeVisibility(String raw, String defaultVal) {
        if (raw == null || raw.isBlank()) return defaultVal;
        String v = raw.trim().toUpperCase(Locale.ROOT);
        if (!"PERSONAL".equals(v) && !"SHARED".equals(v)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_VISIBILITY", "Chế độ hiển thị phải là PERSONAL hoặc SHARED.");
        }
        return v;
    }

    private String sanitize(String raw, int maxLen) {
        if (raw == null) return null;
        String t = raw.trim();
        if (t.isEmpty()) return null;
        return t.length() > maxLen ? t.substring(0, maxLen) : t;
    }

    private ChecklistItemFullDto toChecklistDto(ChecklistItem i, Map<Long, TripMember> members) {
        String assignedName = (i.getAssignedMemberId() != null && members.containsKey(i.getAssignedMemberId()))
            ? members.get(i.getAssignedMemberId()).getName() : null;
        return new ChecklistItemFullDto(
            i.getId(), i.getTripId(), i.getTitle(), i.getDescription(), i.getCategory(), i.getQuantity(),
            i.getPriority(), i.isDone(), i.getAssignedMemberId(), assignedName, i.getVisibility(),
            i.getSourceType(), i.getDisplayOrder(), i.getCreatedByUserId(), i.getCreatedAt(), i.getUpdatedAt()
        );
    }

    private TripTaskDto toTaskDto(TripTask t, Map<Long, TripMember> members) {
        String assignedName = (t.getAssignedMemberId() != null && members.containsKey(t.getAssignedMemberId()))
            ? members.get(t.getAssignedMemberId()).getName() : null;
        return new TripTaskDto(
            t.getId(), t.getTripId(), t.getTitle(), t.getDescription(), t.getAssignedMemberId(), assignedName,
            t.getPriority(), t.getStatus(), t.getDueDate(), t.getCompletedAt(), t.getCreatedByUserId(),
            t.getVersion(), t.getCreatedAt(), t.getUpdatedAt()
        );
    }

    private TripNoteDto toNoteDto(TripNote n) {
        return new TripNoteDto(
            n.getId(), n.getTripId(), n.getTitle(), n.getContent(), n.getVisibility(),
            n.isPinned(), n.getCreatedByUserId(), n.getVersion(), n.getCreatedAt(), n.getUpdatedAt()
        );
    }
}
