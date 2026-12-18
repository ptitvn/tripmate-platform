package vn.tripmate.ai;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import vn.tripmate.account.AccountService;
import vn.tripmate.ai.dto.AiOptionChatDtos.*;
import vn.tripmate.ai.dto.AiOptionsResponse;
import vn.tripmate.ai.service.AiOptionChatService;
import vn.tripmate.ai.service.AiOptionPlannerService;
import vn.tripmate.common.ApiResponse;

import java.security.Principal;

@RestController
@RequestMapping("/api/ai/options/{generationId}")
public class AiOptionChatController {
    private final AiOptionChatService chatService;
    private final AiOptionPlannerService optionPlannerService;
    private final AccountService accounts;

    public AiOptionChatController(
        AiOptionChatService chatService,
        AiOptionPlannerService optionPlannerService,
        AccountService accounts
    ) {
        this.chatService = chatService;
        this.optionPlannerService = optionPlannerService;
        this.accounts = accounts;
    }

    private Long currentUserId(Principal p) {
        return accounts.getByEmail(p.getName()).getId();
    }

    /** Tải toàn bộ trạng thái hội thoại của lần sinh phương án (0 Credit) */
    @GetMapping("/chat")
    public ApiResponse<ChatWorkspaceStateDto> loadChatWorkspace(
        Principal p,
        @PathVariable String generationId
    ) {
        return ApiResponse.ok("Đã tải lịch sử hội thoại trợ lý AI.", chatService.loadWorkspace(currentUserId(p), generationId));
    }

    /** Gửi câu hỏi hoặc yêu cầu chỉnh sửa nhiều lượt trong phạm vi "all" hoặc 1 phương án cụ thể */
    @PostMapping("/chat/messages")
    public ApiResponse<ChatTurnResponseDto> sendMessage(
        Principal p,
        @PathVariable String generationId,
        @Valid @RequestBody ChatMessageRequest req
    ) {
        return ApiResponse.ok("Trợ lý AI đã phản hồi.", chatService.sendMessage(currentUserId(p), generationId, req));
    }

    /** Áp dụng bản xem trước vào phương án mục tiêu hoặc lưu thành bản riêng (0 Credit) */
    @PostMapping("/chat/proposals/{proposalId}/apply")
    public ApiResponse<ApplyProposalResponseDto> applyProposal(
        Principal p,
        @PathVariable String generationId,
        @PathVariable String proposalId,
        @Valid @RequestBody ApplyProposalRequest req
    ) {
        return ApiResponse.ok("Đã áp dụng bản đề xuất thành công (0 Credit).", chatService.applyProposal(currentUserId(p), generationId, proposalId, req));
    }

    /** Bỏ bản nháp đang chờ (0 Credit, không thay đổi phương án) */
    @PostMapping("/chat/proposals/{proposalId}/discard")
    public ApiResponse<Void> discardProposal(
        Principal p,
        @PathVariable String generationId,
        @PathVariable String proposalId
    ) {
        chatService.discardProposal(currentUserId(p), generationId, proposalId);
        return ApiResponse.ok("Đã bỏ bản nháp.", null);
    }

    /** Hoàn tác lần áp dụng gần nhất trong phạm vi hiện tại (0 Credit) */
    @PostMapping("/chat/undo")
    public ApiResponse<UndoChatResponseDto> undoLastApply(
        Principal p,
        @PathVariable String generationId,
        @Valid @RequestBody UndoChatRequest req
    ) {
        return ApiResponse.ok("Đã hoàn tác thay đổi gần nhất (0 Credit).", chatService.undoLastApply(currentUserId(p), generationId, req));
    }

    /** Xóa lịch sử hội thoại của lần sinh phương án này theo quyền riêng tư người dùng (0 Credit) */
    @DeleteMapping("/chat")
    public ApiResponse<Void> clearChatHistory(
        Principal p,
        @PathVariable String generationId
    ) {
        chatService.clearChatHistory(currentUserId(p), generationId);
        return ApiResponse.ok("Đã xóa lịch sử trò chuyện cho phiên phương án này.", null);
    }

    /** Phục hồi 1 phương án đã chỉnh về bản gốc AI tạo ban đầu (0 Credit) */
    @PostMapping("/options/{optionId}/restore-original")
    public ApiResponse<AiOptionsResponse> restoreOriginalOption(
        Principal p,
        @PathVariable String generationId,
        @PathVariable String optionId
    ) {
        return ApiResponse.ok(
            "Đã khôi phục phương án về bản gốc ban đầu (0 Credit).",
            optionPlannerService.restoreOriginalOption(currentUserId(p), generationId, optionId)
        );
    }
}
