package vn.tripmate.ai;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import vn.tripmate.account.AccountService;
import vn.tripmate.ai.dto.AiItineraryResponse;
import vn.tripmate.ai.dto.Phase03CustomizationDtos.*;
import vn.tripmate.ai.service.AiItineraryCustomizationService;
import vn.tripmate.common.ApiResponse;

import java.security.Principal;
import java.util.List;

/**
 * Phase 03 REST API: Chỉnh sửa thủ công (0 Credit), Kéo thả (0 Credit), Mix & Match (0 Credit),
 * AI Thay thế hoạt động / Tạo lại 1 ngày / Điều chỉnh ngôn ngữ tự nhiên (1 Credit propose, 0 Credit apply),
 * và Version History / Undo / Redo (0 Credit).
 */
@RestController
@RequestMapping("/api/ai/itineraries/{itineraryId}")
public class AiItineraryCustomizationController {
    private final AiItineraryCustomizationService service;
    private final AccountService accounts;

    public AiItineraryCustomizationController(AiItineraryCustomizationService service, AccountService accounts) {
        this.service = service;
        this.accounts = accounts;
    }

    private Long currentUserId(Principal p) {
        return accounts.getByEmail(p.getName()).getId();
    }

    // ---- AI-T022: Manual Customization (0 Credit) ----

    @PostMapping("/activities")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<AiItineraryResponse> addActivity(
        Principal p,
        @PathVariable String itineraryId,
        @Valid @RequestBody ActivityUpsertRequest req
    ) {
        return ApiResponse.ok("Đã thêm hoạt động mới vào lịch trình (0 Credit).",
            service.addActivity(currentUserId(p), itineraryId, req));
    }

    @PatchMapping("/activities/{activityId}")
    public ApiResponse<AiItineraryResponse> updateActivity(
        Principal p,
        @PathVariable String itineraryId,
        @PathVariable String activityId,
        @Valid @RequestBody ActivityUpsertRequest req
    ) {
        return ApiResponse.ok("Đã lưu thay đổi hoạt động (0 Credit).",
            service.updateActivity(currentUserId(p), itineraryId, activityId, req));
    }

    @DeleteMapping("/activities/{activityId}")
    public ApiResponse<AiItineraryResponse> deleteActivity(
        Principal p,
        @PathVariable String itineraryId,
        @PathVariable String activityId,
        @RequestParam(required = false) Integer expectedVersion
    ) {
        return ApiResponse.ok("Đã xóa hoạt động khỏi lịch trình (0 Credit).",
            service.deleteActivity(currentUserId(p), itineraryId, activityId, expectedVersion));
    }

    // ---- AI-T026: Drag & Drop / Reorder (0 Credit) ----

    @PostMapping("/reorder")
    public ApiResponse<AiItineraryResponse> reorderActivity(
        Principal p,
        @PathVariable String itineraryId,
        @Valid @RequestBody ActivityReorderRequest req
    ) {
        return ApiResponse.ok("Đã sắp xếp lại thứ tự hoạt động (0 Credit).",
            service.reorderActivity(currentUserId(p), itineraryId, req));
    }

    // ---- AI-T027: Mix & Match Options (0 Credit) ----

    @PostMapping("/mix-match")
    public ApiResponse<AiItineraryResponse> mixAndMatch(
        Principal p,
        @PathVariable String itineraryId,
        @Valid @RequestBody MixAndMatchRequest req
    ) {
        return ApiResponse.ok("Đã kết hợp hoạt động vào lịch trình (0 Credit).",
            service.mixAndMatch(currentUserId(p), itineraryId, req));
    }

    // ---- AI-T023: AI Activity Replacement (1 Credit propose / 0 Credit apply) ----

    @PostMapping("/activities/{activityId}/suggestions")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ActivitySuggestionProposalResponse> proposeReplacement(
        Principal p,
        @PathVariable String itineraryId,
        @PathVariable String activityId,
        @Valid @RequestBody ActivitySuggestionRequest req
    ) {
        return ApiResponse.ok("AI đã đề xuất các hoạt động thay thế. Hãy xem trước và chọn áp dụng.",
            service.proposeActivityReplacement(currentUserId(p), itineraryId, activityId, req));
    }

    @PostMapping("/activities/{activityId}/apply-suggestion")
    public ApiResponse<AiItineraryResponse> applyReplacement(
        Principal p,
        @PathVariable String itineraryId,
        @PathVariable String activityId,
        @Valid @RequestBody ApplyActivitySuggestionRequest req
    ) {
        return ApiResponse.ok("Đã áp dụng hoạt động thay thế (0 Credit).",
            service.applyActivitySuggestion(currentUserId(p), itineraryId, activityId, req));
    }

    // ---- AI-T024: AI Regenerate Single Day (1 Credit propose / 0 Credit apply) ----

    @PostMapping("/days/{dayNumber}/regenerate")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<DayRegenerationProposalResponse> proposeDayRegeneration(
        Principal p,
        @PathVariable String itineraryId,
        @PathVariable int dayNumber,
        @Valid @RequestBody DayRegenerateRequest req
    ) {
        return ApiResponse.ok("AI đã tạo bản xem trước cho Ngày " + dayNumber + ". Hãy so sánh trước khi áp dụng.",
            service.proposeDayRegeneration(currentUserId(p), itineraryId, dayNumber, req));
    }

    @PostMapping("/days/{dayNumber}/apply-regeneration")
    public ApiResponse<AiItineraryResponse> applyDayRegeneration(
        Principal p,
        @PathVariable String itineraryId,
        @PathVariable int dayNumber,
        @Valid @RequestBody ApplyDayRegenerationRequest req
    ) {
        return ApiResponse.ok("Đã áp dụng lịch trình mới cho Ngày " + dayNumber + " (0 Credit).",
            service.applyDayRegeneration(currentUserId(p), itineraryId, dayNumber, req));
    }

    // ---- AI-T025: Natural Language Adjustment (1 Credit propose / 0 Credit apply) ----

    @PostMapping("/adjustments")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<AdjustmentProposalResponse> proposeAdjustment(
        Principal p,
        @PathVariable String itineraryId,
        @Valid @RequestBody NaturalLanguageAdjustmentRequest req
    ) {
        return ApiResponse.ok("AI đã phân tích yêu cầu điều chỉnh. Hãy xem trước các thao tác trước khi áp dụng.",
            service.proposeNaturalLanguageAdjustment(currentUserId(p), itineraryId, req));
    }

    @PostMapping("/adjustments/{proposalId}/apply")
    public ApiResponse<AiItineraryResponse> applyAdjustment(
        Principal p,
        @PathVariable String itineraryId,
        @PathVariable String proposalId,
        @RequestBody(required = false) ApplyAdjustmentRequest req
    ) {
        return ApiResponse.ok("Đã áp dụng các điều chỉnh AI vào lịch trình (0 Credit).",
            service.applyNaturalLanguageAdjustment(currentUserId(p), itineraryId, proposalId, req));
    }

    // ---- AI-T029: Version History, Undo & Redo (0 Credit) ----

    @GetMapping("/versions")
    public ApiResponse<List<ItineraryVersionSummaryDto>> listVersions(Principal p, @PathVariable String itineraryId) {
        return ApiResponse.ok("Lịch sử phiên bản lịch trình.", service.listVersions(currentUserId(p), itineraryId));
    }

    @PostMapping("/versions/{versionNumber}/restore")
    public ApiResponse<AiItineraryResponse> restoreVersion(
        Principal p,
        @PathVariable String itineraryId,
        @PathVariable int versionNumber
    ) {
        return ApiResponse.ok("Đã khôi phục lịch trình về phiên bản v" + versionNumber + " (0 Credit).",
            service.restoreVersion(currentUserId(p), itineraryId, versionNumber));
    }
}
