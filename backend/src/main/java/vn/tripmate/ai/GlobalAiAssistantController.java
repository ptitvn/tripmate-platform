package vn.tripmate.ai;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import vn.tripmate.account.AccountService;
import vn.tripmate.ai.action.AiActionDtos.*;
import vn.tripmate.ai.action.AiActionService;
import vn.tripmate.ai.dto.GlobalAiAssistantDtos.*;
import vn.tripmate.ai.service.GlobalAiAssistantService;
import vn.tripmate.common.ApiResponse;

import java.security.Principal;

@RestController
@RequestMapping("/api/ai/assistant")
public class GlobalAiAssistantController {
    private final GlobalAiAssistantService assistantService;
    private final AiActionService actionService;
    private final AccountService accounts;

    public GlobalAiAssistantController(
        GlobalAiAssistantService assistantService,
        AiActionService actionService,
        AccountService accounts
    ) {
        this.assistantService = assistantService;
        this.actionService = actionService;
        this.accounts = accounts;
    }

    private Long currentUserId(Principal p) {
        return accounts.getByEmail(p.getName()).getId();
    }

    /** Công khai (0 Credit, 0 LLM call): danh mục hướng dẫn thao tác đã xác minh */
    @GetMapping("/public-guide")
    public ApiResponse<PublicGuideOverviewDto> getPublicGuide() {
        return ApiResponse.ok("Danh mục hướng dẫn sử dụng TripMate AI.", assistantService.getPublicGuideOverview());
    }

    /** Công khai (0 Credit, 0 LLM call): tra cứu hướng dẫn cho khách chưa đăng nhập */
    @PostMapping("/public-guide/ask")
    public ApiResponse<PublicGuideAskResponseDto> askPublicGuide(@Valid @RequestBody PublicGuideAskRequest req) {
        return ApiResponse.ok("Phản hồi hướng dẫn công khai.", assistantService.askPublicGuide(req));
    }

    /** Đã đăng nhập (0 Credit): tải danh sách cuộc trò chuyện và hạn mức */
    @GetMapping("/conversations")
    public ApiResponse<AssistantWorkspaceDto> loadWorkspace(Principal p) {
        return ApiResponse.ok("Danh sách cuộc trò chuyện của bạn.", assistantService.loadWorkspace(currentUserId(p)));
    }

    /** Đã đăng nhập (0 Credit): tạo cuộc trò chuyện mới */
    @PostMapping("/conversations")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ConversationDetailDto> createConversation(
        Principal p,
        @Valid @RequestBody(required = false) CreateConversationRequest req
    ) {
        return ApiResponse.ok("Đã tạo cuộc trò chuyện mới.", assistantService.createConversation(currentUserId(p), req));
    }

    /** Đã đăng nhập (0 Credit): xem chi tiết 1 cuộc trò chuyện */
    @GetMapping("/conversations/{conversationId}")
    public ApiResponse<ConversationDetailDto> getConversation(
        Principal p,
        @PathVariable String conversationId
    ) {
        return ApiResponse.ok("Chi tiết cuộc trò chuyện.", assistantService.getConversation(currentUserId(p), conversationId));
    }

    /** Đã đăng nhập (0 Credit): đổi tên cuộc trò chuyện của chính mình */
    @PatchMapping("/conversations/{conversationId}")
    public ApiResponse<ConversationSummaryDto> renameConversation(
        Principal p,
        @PathVariable String conversationId,
        @Valid @RequestBody RenameConversationRequest req
    ) {
        return ApiResponse.ok("Đã đổi tên cuộc trò chuyện.", assistantService.renameConversation(currentUserId(p), conversationId, req));
    }

    /** Đã đăng nhập (0 Credit): xóa cuộc trò chuyện của chính mình */
    @DeleteMapping("/conversations/{conversationId}")
    public ApiResponse<Void> deleteConversation(
        Principal p,
        @PathVariable String conversationId
    ) {
        assistantService.deleteConversation(currentUserId(p), conversationId);
        return ApiResponse.ok("Đã xóa cuộc trò chuyện.", null);
    }

    /** Đã đăng nhập (0 Credit): danh sách chuyến đi người dùng có quyền xem để chọn ngữ cảnh trò chuyện */
    @GetMapping("/context-trips")
    public ApiResponse<java.util.List<TripChoiceDto>> listContextTrips(Principal p) {
        return ApiResponse.ok("Danh sách chuyến đi được phép truy cập.", assistantService.listAccessibleTrips(currentUserId(p)));
    }

    /** Đã đăng nhập: gửi tin nhắn vào trợ lý dùng chung */
    @PostMapping("/messages")
    public ApiResponse<GlobalChatTurnResponseDto> sendMessage(
        Principal p,
        @Valid @RequestBody SendGlobalMessageRequest req
    ) {
        return ApiResponse.ok("Trợ lý AI đã phản hồi.", assistantService.sendMessage(currentUserId(p), req));
    }

    /** Phase 12: Xác nhận và thực thi đề xuất hành động (0 Gemini call, 0 Credit) */
    @PostMapping("/actions/{proposalId}/confirm")
    public ApiResponse<ExecuteActionResponseDto> confirmAction(
        Principal p,
        @PathVariable String proposalId,
        @Valid @RequestBody ConfirmActionRequest req
    ) {
        return ApiResponse.ok("Đã thực hiện thao tác theo xác nhận của bạn.", actionService.confirmProposal(currentUserId(p), proposalId, req));
    }

    /** Phase 12: Hủy đề xuất hành động đang chờ (0 Gemini call, 0 Credit) */
    @PostMapping("/actions/{proposalId}/cancel")
    public ApiResponse<Void> cancelAction(
        Principal p,
        @PathVariable String proposalId
    ) {
        actionService.cancelProposal(currentUserId(p), proposalId);
        return ApiResponse.ok("Đã hủy đề xuất thao tác.", null);
    }

    /** Phase 12: Hoàn tác thao tác vừa thực thi (0 Gemini call, 0 Credit) */
    @PostMapping("/actions/{proposalId}/undo")
    public ApiResponse<UndoActionResponseDto> undoAction(
        Principal p,
        @PathVariable String proposalId
    ) {
        return ApiResponse.ok("Đã hoàn tác thao tác.", actionService.undoProposal(currentUserId(p), proposalId));
    }
}
