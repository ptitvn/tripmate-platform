package vn.tripmate.ai;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import vn.tripmate.account.AccountService;
import vn.tripmate.ai.dto.AiItineraryResponse;
import vn.tripmate.ai.dto.AiOptionsResponse;
import vn.tripmate.ai.dto.AiQuotaStatusDto;
import vn.tripmate.ai.dto.GenerateItineraryRequest;
import vn.tripmate.ai.dto.SelectOptionRequest;
import vn.tripmate.ai.dto.TravelPreferencesRequest;
import vn.tripmate.ai.service.AiDetailedItineraryService;
import vn.tripmate.ai.service.AiOptionPlannerService;
import vn.tripmate.ai.service.AiUsageService;
import vn.tripmate.common.ApiResponse;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/ai")
public class AiPlannerController {
    private final AiPlannerService legacyAi;
    private final AiOptionPlannerService optionPlanner;
    private final AiDetailedItineraryService itineraryService;
    private final AiUsageService usageService;
    private final AccountService accounts;

    public AiPlannerController(
        AiPlannerService legacyAi,
        AiOptionPlannerService optionPlanner,
        AiDetailedItineraryService itineraryService,
        AiUsageService usageService,
        AccountService accounts
    ) {
        this.legacyAi = legacyAi;
        this.optionPlanner = optionPlanner;
        this.itineraryService = itineraryService;
        this.usageService = usageService;
        this.accounts = accounts;
    }

    private Long currentUserId(Principal p) {
        return accounts.getByEmail(p.getName()).getId();
    }

    /** Giữ tương thích ngược API cũ */
    @PostMapping("/suggest")
    public AiSuggestResponse suggest(Principal p, @Valid @RequestBody AiSuggestRequest req) {
        return legacyAi.suggest(currentUserId(p), req);
    }

    /** Phase 01: Tạo 3 phương án du lịch cá nhân hóa từ khảo sát 9 bước (tốn 1 AI Credit) */
    @PostMapping("/options")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<AiOptionsResponse> generateOptions(
        Principal p,
        @Valid @RequestBody TravelPreferencesRequest req
    ) {
        AiOptionsResponse result = optionPlanner.generateThreeOptions(currentUserId(p), req);
        return ApiResponse.ok("Đã tạo thành công 3 phương án du lịch dành riêng cho bạn.", result);
    }

    /** Phase 01: Xem lịch sử các lần tạo phương án đã lưu (0 Credit) */
    @GetMapping("/options")
    public ApiResponse<List<AiOptionsResponse>> listHistory(Principal p) {
        return ApiResponse.ok("Lịch sử phương án AI.", optionPlanner.getHistory(currentUserId(p)));
    }

    /** Phase 01: Xem lại một lần tạo phương án theo generationId (0 Credit, kiểm tra quyền sở hữu) */
    @GetMapping("/options/{generationId}")
    public ApiResponse<AiOptionsResponse> getGeneration(Principal p, @PathVariable String generationId) {
        return ApiResponse.ok("Chi tiết kết quả AI.", optionPlanner.getGeneration(currentUserId(p), generationId));
    }

    /** Phase 01: Lưu phương án người dùng chọn để dùng cho Phase 02 tạo lịch trình chi tiết (0 Credit) */
    @PatchMapping("/options/{generationId}/select")
    public ApiResponse<AiOptionsResponse> selectOption(
        Principal p,
        @PathVariable String generationId,
        @Valid @RequestBody SelectOptionRequest req
    ) {
        AiOptionsResponse updated = optionPlanner.selectOption(currentUserId(p), generationId, req.optionId());
        return ApiResponse.ok("Đã lưu phương án du lịch yêu thích của bạn.", updated);
    }

    /** Phase 01: Kiểm tra số AI Credit và hạn mức còn lại trong ngày (0 Credit) */
    @GetMapping("/quota")
    public ApiResponse<AiQuotaStatusDto> getQuota(Principal p) {
        return ApiResponse.ok("Thông tin hạn mức AI.", usageService.getQuotaStatus(currentUserId(p)));
    }

    /** Phase 02: Tạo lịch trình chi tiết từng ngày từ 1 phương án đã chọn (tốn 2 AI Credits, 0 Credit nếu tái sử dụng) */
    @PostMapping("/itineraries")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<AiItineraryResponse> generateDetailedItinerary(
        Principal p,
        @Valid @RequestBody GenerateItineraryRequest req
    ) {
        AiItineraryResponse result = itineraryService.generateDetailedItinerary(currentUserId(p), req);
        String msg = result.reusedExisting()
            ? "Đã tải lại lịch trình chi tiết đã lưu cho phương án này (0 Credit)."
            : "Đã tạo thành công lịch trình chi tiết từng ngày dành riêng cho bạn.";
        return ApiResponse.ok(msg, result);
    }

    /** Phase 02: Danh sách lịch trình chi tiết đã lưu của người dùng hiện tại (0 Credit) */
    @GetMapping("/itineraries")
    public ApiResponse<List<AiItineraryResponse>> listItineraries(Principal p) {
        return ApiResponse.ok("Danh sách lịch trình AI đã lưu.", itineraryService.listHistory(currentUserId(p)));
    }

    /** Phase 02: Xem chi tiết một lịch trình AI đã lưu (0 Credit, kiểm tra quyền sở hữu) */
    @GetMapping("/itineraries/{itineraryId}")
    public ApiResponse<AiItineraryResponse> getItinerary(Principal p, @PathVariable String itineraryId) {
        return ApiResponse.ok("Chi tiết lịch trình AI.", itineraryService.getItinerary(currentUserId(p), itineraryId));
    }

    /** Phase 02: Danh sách lịch trình chi tiết thuộc một phiên tạo phương án (0 Credit, kiểm tra quyền sở hữu) */
    @GetMapping("/generations/{generationId}/itineraries")
    public ApiResponse<List<AiItineraryResponse>> listGenerationItineraries(Principal p, @PathVariable String generationId) {
        return ApiResponse.ok(
            "Danh sách lịch trình chi tiết của phiên phương án.",
            itineraryService.listByGeneration(currentUserId(p), generationId)
        );
    }
}
