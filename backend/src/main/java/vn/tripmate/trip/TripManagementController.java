package vn.tripmate.trip;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.UserAccount;
import vn.tripmate.common.ApiResponse;
import vn.tripmate.trip.dto.Phase04TripDtos.*;
import vn.tripmate.trip.service.TripManagementService;

import java.security.Principal;
import java.util.List;

/**
 * Phase 04 REST Controller: AI→Trip Conversion, Dashboard Summary, Trip Workspace CRUD,
 * Active Trip Itinerary, Collaboration (OWNER/EDITOR/VIEWER), Invitations, Read-Only Sharing & Active Trip AI.
 */
@RestController
public class TripManagementController {
    private final TripManagementService service;
    private final AccountService accounts;

    public TripManagementController(TripManagementService service, AccountService accounts) {
        this.service = service;
        this.accounts = accounts;
    }

    private UserAccount currentUser(Principal p) {
        return accounts.getByEmail(p.getName());
    }

    // ---- AI-T033: Convert AI Itinerary -> Active Trip (0 Credit) ----

    @PostMapping("/api/ai/itineraries/{itineraryId}/apply")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ApplyAiItineraryResponse> applyAiItinerary(
        Principal p,
        @PathVariable String itineraryId,
        @Valid @RequestBody ApplyAiItineraryRequest req
    ) {
        ApplyAiItineraryResponse res = service.applyAiItineraryToTrip(currentUser(p).getId(), itineraryId, req);
        String msg = res.idempotentReplay()
            ? "Chuyến đi đã được tạo trước đó từ yêu cầu này (0 Credit)."
            : "Đã chuyển lịch trình AI thành chuyến đi thực tế thành công (0 Credit).";
        return ApiResponse.ok(msg, res);
    }

    // ---- AI-T035: Real User Dashboard ----

    @GetMapping("/api/dashboard/summary")
    public ApiResponse<DashboardSummaryDto> getDashboardSummary(Principal p) {
        return ApiResponse.ok("Tổng quan chuyến đi và AI.", service.getDashboardSummary(currentUser(p).getId()));
    }

    // ---- AI-T034: Trip Workspace CRUD, Archive, Restore, Duplicate ----

    @GetMapping("/api/trips/workspace")
    public ApiResponse<List<TripWorkspaceSummaryDto>> listWorkspaceTrips(
        Principal p,
        @RequestParam(defaultValue = "ALL") String filter,
        @RequestParam(required = false) String q
    ) {
        return ApiResponse.ok("Danh sách chuyến đi.", service.listWorkspaceTrips(currentUser(p).getId(), filter, q));
    }

    @PatchMapping("/api/trips/{tripId}/metadata")
    public ApiResponse<TripWorkspaceSummaryDto> updateMetadata(
        Principal p,
        @PathVariable Long tripId,
        @Valid @RequestBody TripMetadataUpdateRequest req
    ) {
        return ApiResponse.ok("Đã cập nhật thông tin chuyến đi.", service.updateTripMetadata(currentUser(p).getId(), tripId, req));
    }

    @PostMapping("/api/trips/{tripId}/archive")
    public ApiResponse<TripWorkspaceSummaryDto> archiveTrip(Principal p, @PathVariable Long tripId) {
        return ApiResponse.ok("Đã lưu trữ chuyến đi.", service.archiveTrip(currentUser(p).getId(), tripId));
    }

    @PostMapping("/api/trips/{tripId}/restore")
    public ApiResponse<TripWorkspaceSummaryDto> restoreTrip(Principal p, @PathVariable Long tripId) {
        return ApiResponse.ok("Đã khôi phục chuyến đi.", service.restoreTrip(currentUser(p).getId(), tripId));
    }

    @PostMapping("/api/trips/{tripId}/duplicate")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<TripWorkspaceSummaryDto> duplicateTrip(Principal p, @PathVariable Long tripId) {
        return ApiResponse.ok("Đã sao chép chuyến đi thành bản nháp riêng tư mới (0 Credit).", service.duplicateTrip(currentUser(p).getId(), tripId));
    }

    // ---- AI-T036: Real Trip Itinerary Management (0 Credit) ----

    @GetMapping("/api/trips/{tripId}/itinerary")
    public ApiResponse<TripItineraryViewDto> getTripItinerary(Principal p, @PathVariable Long tripId) {
        return ApiResponse.ok("Lịch trình chi tiết của chuyến đi.", service.getTripItinerary(currentUser(p).getId(), tripId));
    }

    @PostMapping("/api/trips/{tripId}/days/{dayNumber}/activities")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<TripItineraryViewDto> addTripActivity(
        Principal p,
        @PathVariable Long tripId,
        @PathVariable int dayNumber,
        @Valid @RequestBody TripActivityUpsertRequest req
    ) {
        return ApiResponse.ok("Đã thêm hoạt động vào chuyến đi.", service.addTripActivity(currentUser(p).getId(), tripId, dayNumber, req));
    }

    @PatchMapping("/api/trips/{tripId}/activities/{activityId}")
    public ApiResponse<TripItineraryViewDto> updateTripActivity(
        Principal p,
        @PathVariable Long tripId,
        @PathVariable Long activityId,
        @Valid @RequestBody TripActivityUpsertRequest req
    ) {
        return ApiResponse.ok("Đã cập nhật hoạt động.", service.updateTripActivity(currentUser(p).getId(), tripId, activityId, req));
    }

    @DeleteMapping("/api/trips/{tripId}/activities/{activityId}")
    public ApiResponse<TripItineraryViewDto> deleteTripActivity(
        Principal p,
        @PathVariable Long tripId,
        @PathVariable Long activityId
    ) {
        return ApiResponse.ok("Đã xóa hoạt động.", service.deleteTripActivity(currentUser(p).getId(), tripId, activityId));
    }

    @PatchMapping("/api/trips/{tripId}/activities/reorder")
    public ApiResponse<TripItineraryViewDto> reorderTripActivity(
        Principal p,
        @PathVariable Long tripId,
        @Valid @RequestBody TripActivityReorderRequest req
    ) {
        return ApiResponse.ok("Đã sắp xếp lại hoạt động.", service.reorderTripActivity(currentUser(p).getId(), tripId, req));
    }

    // ---- AI-T037: Collaboration & Invitations (0 Credit) ----

    @GetMapping("/api/trips/{tripId}/collaborators")
    public ApiResponse<List<CollaboratorDto>> listCollaborators(Principal p, @PathVariable Long tripId) {
        return ApiResponse.ok("Danh sách thành viên chuyến đi.", service.listCollaborators(currentUser(p).getId(), tripId));
    }

    @GetMapping("/api/trips/{tripId}/invitations")
    public ApiResponse<List<InvitationSummaryDto>> listInvitations(Principal p, @PathVariable Long tripId) {
        return ApiResponse.ok("Danh sách lời mời.", service.listInvitations(currentUser(p).getId(), tripId));
    }

    @PostMapping("/api/trips/{tripId}/invitations")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<InvitationCreatedResponse> createInvitation(
        Principal p,
        @PathVariable Long tripId,
        @Valid @RequestBody CreateInvitationRequest req
    ) {
        return ApiResponse.ok("Đã tạo liên kết mời thành viên.", service.createInvitation(currentUser(p).getId(), tripId, req));
    }

    @DeleteMapping("/api/trips/{tripId}/invitations/{invitationId}")
    public ApiResponse<Void> revokeInvitation(
        Principal p,
        @PathVariable Long tripId,
        @PathVariable String invitationId
    ) {
        service.revokeInvitation(currentUser(p).getId(), tripId, invitationId);
        return ApiResponse.ok("Đã thu hồi lời mời.", null);
    }

    @PostMapping("/api/trip-invitations/accept")
    public ApiResponse<CollaboratorDto> acceptInvitation(
        Principal p,
        @Valid @RequestBody AcceptInvitationRequest req
    ) {
        UserAccount u = currentUser(p);
        return ApiResponse.ok("Đã tham gia chuyến đi thành công.", service.acceptInvitation(u.getId(), u.getEmail(), req));
    }

    @PatchMapping("/api/trips/{tripId}/collaborators/{collaboratorId}")
    public ApiResponse<CollaboratorDto> updateCollaboratorRole(
        Principal p,
        @PathVariable Long tripId,
        @PathVariable Long collaboratorId,
        @Valid @RequestBody UpdateCollaboratorRoleRequest req
    ) {
        return ApiResponse.ok("Đã cập nhật quyền thành viên.", service.updateCollaboratorRole(currentUser(p).getId(), tripId, collaboratorId, req));
    }

    @DeleteMapping("/api/trips/{tripId}/collaborators/{collaboratorId}")
    public ApiResponse<Void> removeCollaborator(
        Principal p,
        @PathVariable Long tripId,
        @PathVariable Long collaboratorId
    ) {
        service.removeCollaborator(currentUser(p).getId(), tripId, collaboratorId);
        return ApiResponse.ok("Đã xóa thành viên khỏi chuyến đi.", null);
    }

    @PostMapping("/api/trips/{tripId}/leave")
    public ApiResponse<Void> leaveTrip(Principal p, @PathVariable Long tripId) {
        service.leaveTrip(currentUser(p).getId(), tripId);
        return ApiResponse.ok("Bạn đã rời khỏi chuyến đi.", null);
    }

    // ---- AI-T038: Read-Only Sharing (0 Credit) ----

    @PostMapping("/api/trips/{tripId}/share")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ShareLinkResponse> createShareLink(Principal p, @PathVariable Long tripId) {
        return ApiResponse.ok("Đã tạo liên kết chia sẻ chỉ đọc.", service.createShareLink(currentUser(p).getId(), tripId));
    }

    @DeleteMapping("/api/trips/{tripId}/share")
    public ApiResponse<Void> revokeShareLink(Principal p, @PathVariable Long tripId) {
        service.revokeShareLink(currentUser(p).getId(), tripId);
        return ApiResponse.ok("Đã tắt chia sẻ và đưa chuyến đi về chế độ Riêng tư.", null);
    }

    @GetMapping("/api/public/trips/{shareToken}")
    public ApiResponse<PublicSharedTripDto> getPublicSharedTrip(@PathVariable String shareToken) {
        return ApiResponse.ok("Bản xem trước lịch trình được chia sẻ.", service.getPublicSharedTrip(shareToken));
    }

    // ---- AI-T039: AI Integration into Active Trip (1 Credit charged to requester) ----

    @PostMapping("/api/trips/{tripId}/ai/suggest-activity")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ActiveTripAiSuggestResponse> suggestActiveTripActivity(
        Principal p,
        @PathVariable Long tripId,
        @Valid @RequestBody ActiveTripAiSuggestRequest req
    ) {
        return ApiResponse.ok("AI đã đề xuất hoạt động thay thế cho chuyến đi.", service.suggestActiveTripActivity(currentUser(p).getId(), tripId, req));
    }
}
