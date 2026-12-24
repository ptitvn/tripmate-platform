package vn.tripmate.community;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import vn.tripmate.account.AccountService;
import vn.tripmate.common.ApiResponse;
import vn.tripmate.community.service.CommunityService;
import vn.tripmate.utilities.dto.Phase06cDtos.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/community/posts")
public class CommunityController {
    private final CommunityService community;
    private final AccountService accounts;

    public CommunityController(CommunityService community, AccountService accounts) {
        this.community = community;
        this.accounts = accounts;
    }

    private Long optionalUserId(Principal p) {
        return p == null ? null : accounts.getByEmail(p.getName()).getId();
    }

    private Long requiredUserId(Principal p) {
        return accounts.getByEmail(p.getName()).getId();
    }

    @GetMapping
    public ApiResponse<CommunityPostPageDto> list(
        Principal p,
        @RequestParam(required = false) String destination,
        @RequestParam(required = false) String q,
        @RequestParam(defaultValue = "false") boolean savedOnly,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "12") int size
    ) {
        return ApiResponse.ok("Danh sách lịch trình cộng đồng.",
            community.listPublishedPosts(optionalUserId(p), destination, q, savedOnly, page, size));
    }

    @GetMapping("/{postId}")
    public ApiResponse<CommunityPostDetailDto> detail(Principal p, @PathVariable Long postId) {
        return ApiResponse.ok("Chi tiết lịch trình cộng đồng.", community.getPostDetail(optionalUserId(p), postId));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<CommunityPostDetailDto> create(Principal p, @Valid @RequestBody CommunityPostCreateRequest req) {
        return ApiResponse.ok("Đã xuất bản lịch trình cộng đồng.", community.createPost(requiredUserId(p), req));
    }

    @PatchMapping("/{postId}")
    public ApiResponse<CommunityPostDetailDto> update(
        Principal p, @PathVariable Long postId, @Valid @RequestBody CommunityPostPatchRequest req
    ) {
        return ApiResponse.ok("Đã cập nhật bài viết.", community.updatePost(requiredUserId(p), postId, req));
    }

    @DeleteMapping("/{postId}")
    public ApiResponse<Void> delete(Principal p, @PathVariable Long postId) {
        community.deletePost(requiredUserId(p), postId);
        return ApiResponse.ok("Đã xóa bài viết cộng đồng.", null);
    }

    @PostMapping("/{postId}/save")
    public ApiResponse<Void> save(Principal p, @PathVariable Long postId) {
        community.savePost(requiredUserId(p), postId);
        return ApiResponse.ok("Đã lưu bài viết.", null);
    }

    @DeleteMapping("/{postId}/save")
    public ApiResponse<Void> unsave(Principal p, @PathVariable Long postId) {
        community.unsavePost(requiredUserId(p), postId);
        return ApiResponse.ok("Đã bỏ lưu bài viết.", null);
    }

    @PostMapping("/{postId}/copy-trip")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<CopyCommunityTripResponse> copyTrip(Principal p, @PathVariable Long postId) {
        return ApiResponse.ok("Đã sao chép lịch trình thành chuyến đi mới (0 Credit).",
            community.copyToNewTrip(requiredUserId(p), postId));
    }

    @PostMapping("/{postId}/report")
    public ApiResponse<java.util.Map<String, Object>> report(
        Principal p, @PathVariable Long postId, @Valid @RequestBody CommunityPostReportRequest req
    ) {
        boolean created = community.reportPost(requiredUserId(p), postId, req);
        String msg = created
            ? "Đã ghi nhận báo cáo bài viết. Quản trị viên sẽ xem xét trong thời gian sớm nhất."
            : "Bạn đã báo cáo bài viết này trước đó và đang chờ xử lý.";
        return ApiResponse.ok(msg, java.util.Map.of("alreadyReported", !created));
    }

    @GetMapping("/reports/my")
    public ApiResponse<java.util.List<MyCommunityReportDto>> myReports(Principal p) {
        return ApiResponse.ok("Lịch sử báo cáo của tôi.", community.listMyReports(requiredUserId(p)));
    }
}
