package vn.tripmate.utilities;

import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import vn.tripmate.account.AccountService;
import vn.tripmate.common.ApiResponse;
import vn.tripmate.utilities.dto.Phase06cDtos.*;
import vn.tripmate.utilities.service.TripUtilitiesService;

import java.security.Principal;
import java.time.LocalDate;
import java.util.List;

@RestController
public class TripUtilitiesController {
    private final TripUtilitiesService utilities;
    private final AccountService accounts;

    public TripUtilitiesController(TripUtilitiesService utilities, AccountService accounts) {
        this.utilities = utilities;
        this.accounts = accounts;
    }

    private Long userId(Principal p) {
        return accounts.getByEmail(p.getName()).getId();
    }

    // ---- Checklist (T073 & T074) ----

    @GetMapping("/api/trips/{tripId}/checklist")
    public ApiResponse<ChecklistBoardDto> getChecklist(
        Principal p,
        @PathVariable Long tripId,
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) Boolean completed,
        @RequestParam(required = false) String visibility
    ) {
        return ApiResponse.ok("Danh sách checklist hành lý.", utilities.getChecklist(userId(p), tripId, q, category, completed, visibility));
    }

    @PostMapping("/api/trips/{tripId}/checklist/items")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ChecklistItemFullDto> addChecklistItem(
        Principal p, @PathVariable Long tripId, @Valid @RequestBody ChecklistItemCreateRequest req
    ) {
        return ApiResponse.ok("Đã thêm vật dụng vào checklist.", utilities.addChecklistItem(userId(p), tripId, req));
    }

    @PatchMapping("/api/trips/{tripId}/checklist/items/{itemId}")
    public ApiResponse<ChecklistItemFullDto> updateChecklistItem(
        Principal p, @PathVariable Long tripId, @PathVariable Long itemId, @Valid @RequestBody ChecklistItemPatchRequest req
    ) {
        return ApiResponse.ok("Đã cập nhật vật dụng.", utilities.updateChecklistItem(userId(p), tripId, itemId, req));
    }

    @PostMapping("/api/trips/{tripId}/checklist/items/{itemId}/toggle")
    public ApiResponse<ChecklistItemFullDto> toggleChecklistItem(
        Principal p, @PathVariable Long tripId, @PathVariable Long itemId
    ) {
        return ApiResponse.ok("Đã cập nhật trạng thái chuẩn bị.", utilities.toggleChecklistItem(userId(p), tripId, itemId));
    }

    @DeleteMapping("/api/trips/{tripId}/checklist/items/{itemId}")
    public ApiResponse<Void> deleteChecklistItem(Principal p, @PathVariable Long tripId, @PathVariable Long itemId) {
        utilities.deleteChecklistItem(userId(p), tripId, itemId);
        return ApiResponse.ok("Đã xóa vật dụng khỏi checklist.", null);
    }

    @PostMapping("/api/trips/{tripId}/checklist/copy-from/{sourceTripId}")
    public ApiResponse<ApplyChecklistSuggestionsResponse> copyChecklist(
        Principal p, @PathVariable Long tripId, @PathVariable Long sourceTripId
    ) {
        return ApiResponse.ok("Đã sao chép checklist từ chuyến đi trước (0 Credit).",
            utilities.copyChecklistFromTrip(userId(p), tripId, sourceTripId));
    }

    @PostMapping("/api/trips/{tripId}/checklist/ai-suggestions")
    public ApiResponse<AiChecklistSuggestResponse> generateAiSuggestions(
        Principal p, @PathVariable Long tripId, @Valid @RequestBody(required = false) AiChecklistSuggestRequest req
    ) {
        AiChecklistSuggestRequest safeReq = req != null ? req : new AiChecklistSuggestRequest(null, false, null, null);
        return ApiResponse.ok("AI đã đề xuất danh sách hành lý cá nhân hóa.",
            utilities.generateAiChecklistSuggestions(userId(p), tripId, safeReq));
    }

    @PostMapping("/api/trips/{tripId}/checklist/apply-suggestions")
    public ApiResponse<ApplyChecklistSuggestionsResponse> applyAiSuggestions(
        Principal p, @PathVariable Long tripId, @Valid @RequestBody ApplyChecklistSuggestionsRequest req
    ) {
        return ApiResponse.ok("Đã áp dụng các vật dụng đã chọn vào checklist (0 Credit).",
            utilities.applyAiChecklistSuggestions(userId(p), tripId, req));
    }

    // ---- Trip Tasks (T075) ----

    @GetMapping("/api/trips/{tripId}/tasks")
    public ApiResponse<List<TripTaskDto>> listTasks(
        Principal p,
        @PathVariable Long tripId,
        @RequestParam(required = false) Long assignedMemberId,
        @RequestParam(required = false) String status,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dueBefore
    ) {
        return ApiResponse.ok("Danh sách công việc chuẩn bị.", utilities.listTasks(userId(p), tripId, assignedMemberId, status, dueBefore));
    }

    @PostMapping("/api/trips/{tripId}/tasks")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<TripTaskDto> createTask(
        Principal p, @PathVariable Long tripId, @Valid @RequestBody TripTaskUpsertRequest req
    ) {
        return ApiResponse.ok("Đã tạo công việc chuẩn bị.", utilities.createTask(userId(p), tripId, req));
    }

    @PatchMapping("/api/trips/{tripId}/tasks/{taskId}")
    public ApiResponse<TripTaskDto> updateTask(
        Principal p, @PathVariable Long tripId, @PathVariable Long taskId, @Valid @RequestBody TripTaskUpsertRequest req
    ) {
        return ApiResponse.ok("Đã cập nhật công việc.", utilities.updateTask(userId(p), tripId, taskId, req));
    }

    @DeleteMapping("/api/trips/{tripId}/tasks/{taskId}")
    public ApiResponse<Void> deleteTask(Principal p, @PathVariable Long tripId, @PathVariable Long taskId) {
        utilities.deleteTask(userId(p), tripId, taskId);
        return ApiResponse.ok("Đã xóa công việc.", null);
    }

    // ---- Trip Notes (T076) ----

    @GetMapping("/api/trips/{tripId}/notes")
    public ApiResponse<List<TripNoteDto>> listNotes(
        Principal p,
        @PathVariable Long tripId,
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String visibility
    ) {
        return ApiResponse.ok("Danh sách ghi chú chuyến đi.", utilities.listNotes(userId(p), tripId, q, visibility));
    }

    @PostMapping("/api/trips/{tripId}/notes")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<TripNoteDto> createNote(
        Principal p, @PathVariable Long tripId, @Valid @RequestBody TripNoteUpsertRequest req
    ) {
        return ApiResponse.ok("Đã tạo ghi chú.", utilities.createNote(userId(p), tripId, req));
    }

    @PatchMapping("/api/trips/{tripId}/notes/{noteId}")
    public ApiResponse<TripNoteDto> updateNote(
        Principal p, @PathVariable Long tripId, @PathVariable Long noteId, @Valid @RequestBody TripNoteUpsertRequest req
    ) {
        return ApiResponse.ok("Đã cập nhật ghi chú.", utilities.updateNote(userId(p), tripId, noteId, req));
    }

    @DeleteMapping("/api/trips/{tripId}/notes/{noteId}")
    public ApiResponse<Void> deleteNote(Principal p, @PathVariable Long tripId, @PathVariable Long noteId) {
        utilities.deleteNote(userId(p), tripId, noteId);
        return ApiResponse.ok("Đã xóa ghi chú.", null);
    }

    // ---- Export Preview (T078) ----

    @GetMapping("/api/trips/{tripId}/export/preview")
    public ApiResponse<TripExportPreviewDto> getExportPreview(
        Principal p,
        @PathVariable Long tripId,
        @RequestParam(defaultValue = "false") boolean includeSharedNotes
    ) {
        return ApiResponse.ok("Bản xem trước xuất lịch trình (0 Credit).",
            utilities.getExportPreview(userId(p), tripId, includeSharedNotes));
    }
}
