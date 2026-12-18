package vn.tripmate.ai.action;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public final class AiActionDtos {
    private AiActionDtos() {}

    public static final String TOOL_ADD_CHECKLIST = "ADD_CHECKLIST_ITEMS";
    public static final String TOOL_ADD_ACTIVITY = "ADD_TRIP_ACTIVITY";

    public record ChecklistProposalItemDto(
        String title,
        String category,
        int quantity,
        String priority,
        boolean duplicate,
        boolean selected
    ) {}

    public record ActivityProposalPayloadDto(
        int dayNumber,
        String date,
        String startTime,
        String endTime,
        String title,
        String placeName,
        String category,
        long estimatedCostVnd,
        String notes,
        boolean timeConflict,
        boolean lockedConflict,
        boolean duplicateActivity,
        String estimationNote
    ) {}

    public record ActionProposalDto(
        String proposalId,
        String conversationId,
        Long tripId,
        String tripTitle,
        String actionType,
        String title,
        String summary,
        List<ChecklistProposalItemDto> checklistItems,
        ActivityProposalPayloadDto activity,
        List<String> warnings,
        int sourceVersion,
        String status,
        Instant expiresAt,
        boolean canUndo
    ) {}

    public record ConfirmActionRequest(
        @NotBlank(message = "Thiếu mã chống gửi trùng (idempotencyKey).")
        @Size(max = 80)
        String idempotencyKey,

        /** Chỉ dùng cho ADD_CHECKLIST_ITEMS: danh sách chỉ số món người dùng chọn giữ lại (null = giữ các món selected mặc định) */
        List<Integer> selectedIndices
    ) {}

    public record ExecuteActionResponseDto(
        String proposalId,
        Long tripId,
        String actionType,
        String status,
        String message,
        int itemsCreated,
        List<Long> createdIds,
        String viewHref,
        boolean canUndo,
        boolean idempotentReplay
    ) {}

    public record UndoActionResponseDto(
        String proposalId,
        Long tripId,
        String actionType,
        String status,
        String message,
        int itemsRemoved
    ) {}
}
