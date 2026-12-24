package vn.tripmate.utilities.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class Phase06cDtos {
    private Phase06cDtos() {}

    public static final List<String> CHECKLIST_CATEGORIES = List.of(
        "Giấy tờ cá nhân",
        "Quần áo",
        "Đồ vệ sinh cá nhân",
        "Thiết bị điện tử",
        "Sạc và phụ kiện",
        "Đồ dùng y tế",
        "Đồ ăn và nước uống",
        "Đồ dùng trẻ em",
        "Đồ dùng ngoài trời",
        "Đồ dùng đi biển",
        "Đồ dùng thời tiết lạnh",
        "Vật dụng khác"
    );

    public static final List<String> CHECKLIST_PRIORITIES = List.of("ESSENTIAL", "RECOMMENDED", "OPTIONAL");
    public static final List<String> TASK_PRIORITIES = List.of("LOW", "MEDIUM", "HIGH");
    public static final List<String> TASK_STATUSES = List.of("TODO", "IN_PROGRESS", "DONE");

    // ---- Checklist (T073 & T074) ----

    public record ChecklistItemCreateRequest(
        @NotBlank @Size(max = 120) String title,
        @Size(max = 400) String description,
        @Size(max = 60) String category,
        @Min(1) @Max(999) Integer quantity,
        String priority,
        Long assignedMemberId,
        String visibility,
        Integer displayOrder
    ) {}

    public record ChecklistItemPatchRequest(
        @Size(max = 120) String title,
        @Size(max = 400) String description,
        @Size(max = 60) String category,
        @Min(1) @Max(999) Integer quantity,
        String priority,
        Boolean completed,
        Long assignedMemberId,
        String visibility,
        Integer displayOrder
    ) {}

    public record ChecklistItemFullDto(
        Long id,
        Long tripId,
        String title,
        String description,
        String category,
        int quantity,
        String priority,
        boolean completed,
        Long assignedMemberId,
        String assignedMemberName,
        String visibility,
        String sourceType,
        int displayOrder,
        Long createdByUserId,
        Instant createdAt,
        Instant updatedAt
    ) {}

    public record ChecklistProgressDto(
        int totalItems,
        int completedItems,
        int remainingItems,
        int completionPercent,
        int essentialRemainingItems
    ) {}

    public record ChecklistBoardDto(
        Long tripId,
        ChecklistProgressDto progress,
        List<ChecklistItemFullDto> items,
        List<String> categories
    ) {}

    public record AiChecklistSuggestRequest(
        @Size(max = 400) String extraRequirements,
        Boolean travelingWithChildren,
        @Size(max = 120) String transportMode,
        @Size(max = 120) String accommodationType
    ) {}

    public record AiChecklistSuggestionItem(
        String title,
        String category,
        int quantity,
        String priority,
        String reason,
        boolean optional,
        String warning,
        boolean alreadyInChecklist
    ) {}

    public record AiChecklistSuggestResponse(
        Long tripId,
        int creditCost,
        int creditsRemaining,
        String weatherDisclaimer,
        List<AiChecklistSuggestionItem> suggestions
    ) {}

    public record ApplyChecklistSuggestionsRequest(
        @NotEmpty @Valid List<ChecklistItemCreateRequest> items,
        String visibility
    ) {}

    public record ApplyChecklistSuggestionsResponse(
        int addedCount,
        int skippedDuplicateCount,
        ChecklistBoardDto board
    ) {}

    // ---- Trip Tasks (T075) ----

    public record TripTaskUpsertRequest(
        @NotBlank @Size(max = 160) String title,
        @Size(max = 2000) String description,
        Long assignedMemberId,
        String priority,
        String status,
        LocalDate dueDate
    ) {}

    public record TripTaskDto(
        Long id,
        Long tripId,
        String title,
        String description,
        Long assignedMemberId,
        String assignedMemberName,
        String priority,
        String status,
        LocalDate dueDate,
        Instant completedAt,
        Long createdByUserId,
        long version,
        Instant createdAt,
        Instant updatedAt
    ) {}

    // ---- Trip Notes (T076) ----

    public record TripNoteUpsertRequest(
        @NotBlank @Size(max = 160) String title,
        @NotBlank @Size(max = 8000) String content,
        String visibility,
        Boolean pinned
    ) {}

    public record TripNoteDto(
        Long id,
        Long tripId,
        String title,
        String content,
        String visibility,
        boolean pinned,
        Long createdByUserId,
        long version,
        Instant createdAt,
        Instant updatedAt
    ) {}

    // ---- Notifications (T077 + Phase 17.1H) ----

    public record NotificationDto(
        Long id,
        Long actorUserId,
        String type,
        String category,
        String priority,
        String title,
        String message,
        String referenceType,
        String referenceId,
        String actionUrl,
        boolean read,
        Instant readAt,
        boolean archived,
        Instant archivedAt,
        Instant expiresAt,
        Instant createdAt
    ) {
        public NotificationDto(
            Long id, String type, String title, String message,
            String referenceType, String referenceId,
            boolean read, Instant readAt, Instant createdAt
        ) {
            this(id, null, type, "SYSTEM", "NORMAL", title, message, referenceType, referenceId, null, read, readAt, false, null, null, createdAt);
        }
    }

    public record NotificationPageDto(
        List<NotificationDto> items,
        int page,
        int size,
        long totalItems,
        int totalPages,
        long unreadCount
    ) {}

    public record NotificationBatchRequest(
        @NotEmpty @Size(max = 100) List<@NotNull Long> ids,
        @NotBlank String action // MARK_READ | MARK_UNREAD | ARCHIVE | RESTORE | DELETE
    ) {}

    public record NotificationPreferenceRequest(
        boolean tripInvitationsEnabled,
        boolean taskRemindersEnabled,
        boolean departureRemindersEnabled,
        boolean checklistRemindersEnabled,
        boolean financeAlertsEnabled,
        boolean aiAlertsEnabled,
        @Size(max = 64) String timezone,
        Boolean communityEnabled,
        Boolean productUpdatesEnabled,
        Boolean inAppEnabled,
        Boolean emailEnabled,
        @Size(max = 5) String quietHoursStart,
        @Size(max = 5) String quietHoursEnd,
        @Min(1) @Max(168) Integer departureHoursBefore,
        @Min(5) @Max(240) Integer activityMinutesBefore,
        @Min(1) @Max(168) Integer taskHoursBefore
    ) {
        public NotificationPreferenceRequest(
            boolean tripInvitationsEnabled, boolean taskRemindersEnabled,
            boolean departureRemindersEnabled, boolean checklistRemindersEnabled,
            boolean financeAlertsEnabled, boolean aiAlertsEnabled, String timezone
        ) {
            this(tripInvitationsEnabled, taskRemindersEnabled, departureRemindersEnabled, checklistRemindersEnabled,
                financeAlertsEnabled, aiAlertsEnabled, timezone, null, null, null, null, null, null, null, null, null);
        }
    }

    public record NotificationPreferenceDto(
        boolean tripInvitationsEnabled,
        boolean taskRemindersEnabled,
        boolean departureRemindersEnabled,
        boolean checklistRemindersEnabled,
        boolean financeAlertsEnabled,
        boolean aiAlertsEnabled,
        boolean communityEnabled,
        boolean productUpdatesEnabled,
        boolean inAppEnabled,
        boolean emailEnabled,
        boolean emailChannelAvailable,
        String quietHoursStart,
        String quietHoursEnd,
        int departureHoursBefore,
        int activityMinutesBefore,
        int taskHoursBefore,
        String timezone,
        Instant updatedAt
    ) {
        public NotificationPreferenceDto(
            boolean tripInvitationsEnabled, boolean taskRemindersEnabled,
            boolean departureRemindersEnabled, boolean checklistRemindersEnabled,
            boolean financeAlertsEnabled, boolean aiAlertsEnabled, String timezone, Instant updatedAt
        ) {
            this(tripInvitationsEnabled, taskRemindersEnabled, departureRemindersEnabled, checklistRemindersEnabled,
                financeAlertsEnabled, aiAlertsEnabled, true, true, true, false, false, null, null, 24, 30, 24, timezone, updatedAt);
        }
    }

    public record AdminNotificationCampaignRequest(
        @NotBlank @Size(max = 160) String title,
        @NotBlank @Size(max = 500) String message,
        @Size(max = 32) String category,
        @Size(max = 16) String priority,
        @NotBlank String targetAudience, // ALL_USERS | ROLE | SPECIFIC_USERS
        @Size(max = 24) String targetRole,
        List<Long> targetUserIds,
        @Size(max = 300) String actionUrl,
        Instant scheduledAt,
        Instant expiresAt,
        Boolean saveAsDraft,
        @Size(max = 80) String idempotencyKey
    ) {}

    public record AdminNotificationCampaignDto(
        Long id,
        Long createdByUserId,
        String title,
        String message,
        String category,
        String priority,
        String targetAudience,
        String targetRole,
        String actionUrl,
        String status,
        Instant scheduledAt,
        Instant sentAt,
        Instant expiresAt,
        int recipientCount,
        long readCount,
        double readRatePercent,
        Instant createdAt
    ) {}

    // ---- Export Preview (T078) ----

    public record ExportActivityDto(
        LocalDate date,
        String startTime,
        String endTime,
        String title,
        String category,
        String place,
        long estimatedCostVnd,
        String note
    ) {}

    public record ExportAccommodationDto(
        String name,
        String address,
        LocalDate checkIn,
        LocalDate checkOut,
        String provider
    ) {}

    public record TripExportPreviewDto(
        Long tripId,
        String title,
        String destination,
        LocalDate startDate,
        LocalDate endDate,
        int travelerCount,
        String description,
        long plannedBudgetVnd,
        long estimatedItineraryCostVnd,
        String currency,
        List<ExportActivityDto> activities,
        List<ExportAccommodationDto> accommodations,
        List<String> sharedNotes,
        String costDisclaimer,
        String unverifiedDataWarning,
        String privacyNote
    ) {}

    // ---- Community MVP (T079) ----

    public record CommunityPostCreateRequest(
        @NotNull Long sourceTripId,
        @NotBlank @Size(max = 180) String title,
        @Size(max = 3000) String description,
        @Size(max = 500) String coverImageUrl,
        Boolean allowCopy,
        String status
    ) {}

    public record CommunityPostPatchRequest(
        @Size(max = 180) String title,
        @Size(max = 3000) String description,
        Boolean allowCopy,
        String status
    ) {}

    public record CommunityPostReportRequest(
        @NotBlank @Size(max = 1000) String reason,
        @Size(max = 40) String category
    ) {
        public CommunityPostReportRequest(String reason) {
            this(reason, null);
        }
    }

    public record MyCommunityReportDto(
        Long id,
        Long postId,
        String postTitle,
        String postCoverImageUrl,
        String authorName,
        String category,
        String categoryLabel,
        String reason,
        String status,
        String statusLabel,
        String publicModerationResult,
        Instant createdAt,
        Instant reviewedAt
    ) {}

    public record CommunitySnapshotActivity(
        int dayOffset,
        String startTime,
        String title,
        String category,
        String place,
        long estimatedCostVnd
    ) {}

    public record CommunityItinerarySnapshot(
        String destination,
        int durationDays,
        int travelerCount,
        String travelStyle,
        long estimatedTotalCostVnd,
        String currency,
        List<CommunitySnapshotActivity> activities
    ) {}

    public record CommunityPostSummaryDto(
        Long id,
        Long authorId,
        String authorName,
        String title,
        String description,
        String destination,
        String coverImageUrl,
        boolean allowCopy,
        boolean aiAssisted,
        String status,
        int durationDays,
        int activityCount,
        boolean savedByMe,
        Instant createdAt
    ) {}

    public record CommunityPostDetailDto(
        Long id,
        Long authorId,
        String authorName,
        String title,
        String description,
        String destination,
        String coverImageUrl,
        boolean allowCopy,
        boolean aiAssisted,
        String status,
        boolean savedByMe,
        CommunityItinerarySnapshot snapshot,
        String disclaimer,
        Instant createdAt,
        Instant updatedAt
    ) {}

    public record CommunityPostPageDto(
        List<CommunityPostSummaryDto> items,
        int page,
        int size,
        long totalItems,
        int totalPages
    ) {}

    public record CopyCommunityTripResponse(
        Long newTripId,
        String title,
        String destination,
        int copiedActivityCount,
        String privacyNote
    ) {}
}
