package vn.tripmate.admin.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import vn.tripmate.utilities.dto.Phase06cDtos.CommunityItinerarySnapshot;

public final class AdminCommunityModerationDtos {
    private AdminCommunityModerationDtos() {}

    public record ModerationStatsDto(
        long totalReports,
        long totalReportedPosts,
        long pendingReports,
        long pendingPosts,
        long reviewingReports,
        long reviewingPosts,
        long resolvedReports,
        long dismissedReports,
        long hiddenPosts,
        long removedPosts,
        long totalPosts,
        int autoHideThreshold,
        List<Map<String, String>> violationCategories
    ) {}

    public record ModerationQueueItemDto(
        Long postId,
        String title,
        String coverImageUrl,
        String destination,
        Long authorId,
        String authorName,
        String authorEmail,
        String primaryViolationCategory,
        String primaryViolationLabel,
        List<String> violationCategories,
        int totalReportCount,
        int activeReportCount,
        long distinctReporterCount,
        Instant latestReportedAt,
        String postStatus,
        String hiddenSource,
        String removedSource,
        String moderationState,
        String aggregateReportStatus,
        long version,
        Instant createdAt
    ) {}

    public record ModerationQueuePageDto(
        List<ModerationQueueItemDto> items,
        int page,
        int size,
        long totalItems,
        int totalPages
    ) {}

    /**
     * Anonymized report DTO for Admin inspection: NEVER exposes reporterUserId, name, or email.
     */
    public record SanitizedReportItemDto(
        Long reportId,
        String anonymousReporterLabel,
        String violationCategory,
        String violationCategoryLabel,
        String reason,
        String status,
        int moderationCycle,
        Long reviewedByAdminId,
        Instant reviewedAt,
        String resolution,
        Instant createdAt
    ) {}

    public record ModerationHistoryItemDto(
        Long id,
        Long postId,
        String postTitle,
        Long adminUserId,
        String adminName,
        String actionType,
        String violationCategory,
        String previousPostStatus,
        String newPostStatus,
        String previousReportStatus,
        String newReportStatus,
        String publicReason,
        String internalNote,
        boolean violationConfirmed,
        Instant createdAt
    ) {}

    public record ModerationAuthorProfileDto(
        Long authorId,
        String name,
        String email,
        String avatarInitials,
        String accountStatus,
        Instant joinedAt,
        long totalPostsCount,
        long confirmedViolationCount,
        List<ModerationHistoryItemDto> recentModerationHistory
    ) {}

    public record ModerationPostContentDto(
        Long postId,
        String title,
        String description,
        String destination,
        String coverImageUrl,
        String status,
        String hiddenSource,
        String removedSource,
        String moderationState,
        boolean allowCopy,
        boolean aiAssisted,
        int reportCount,
        int activeReportCount,
        boolean eligibleForRestore,
        long version,
        CommunityItinerarySnapshot sharedItinerary,
        Instant createdAt,
        Instant updatedAt
    ) {}

    public record ModerationPostDetailDto(
        ModerationPostContentDto post,
        ModerationAuthorProfileDto author,
        List<SanitizedReportItemDto> reports,
        List<ModerationHistoryItemDto> moderationHistory
    ) {}

    public record ModerationActionRequest(
        @NotBlank @Size(max = 40) String actionType,
        @Size(max = 40) String violationCategory,
        @NotBlank @Size(min = 5, max = 400) String publicReason,
        @Size(max = 500) String internalNote,
        Boolean restoreAutoHidden,
        Long expectedVersion,
        @Size(max = 80) String idempotencyKey
    ) {}

    public record ModerationActionResponseDto(
        Long actionId,
        Long postId,
        String actionType,
        String postStatus,
        String hiddenSource,
        String removedSource,
        String moderationState,
        int activeReportCount,
        long version,
        boolean idempotentReplay
    ) {}
}
