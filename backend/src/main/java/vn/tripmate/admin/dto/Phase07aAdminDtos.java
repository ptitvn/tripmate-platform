package vn.tripmate.admin.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class Phase07aAdminDtos {
    private Phase07aAdminDtos() {}

    // ---- Dashboard (T083) ----

    public record AdminDashboardSummaryDto(
        long totalUsers,
        long newUsersInPeriod,
        long activeUsers,
        long suspendedUsers,
        long totalTrips,
        long totalDestinations,
        long totalAiItineraries,
        long totalAiRequests,
        long succeededAiRequests,
        long failedAiRequests,
        long totalCreditsConsumed,
        long totalInputTokens,
        long totalOutputTokens,
        long totalTokens,
        BigDecimal estimatedAiCostUsd,
        long totalCommunityPosts,
        long pendingModerationReports,
        int periodDays,
        String aiStatusNote
    ) {}

    public record DailyMetricPoint(String date, long count, long secondaryValue) {}

    // ---- User Management (T084) ----

    public record AdminUserSummaryDto(
        Long id,
        String name,
        String email,
        String role,
        String status,
        String planCode,
        int creditsRemaining,
        int totalCreditsUsed,
        boolean emailVerified,
        String authProvider,
        long tripCount,
        Instant createdAt,
        Instant updatedAt
    ) {}

    public record AdminUserStatsDto(
        long totalUsers,
        long activeUsers,
        long suspendedUsers,
        long adminUsers,
        long googleLinkedUsers
    ) {}

    public record AdminUserPageDto(
        List<AdminUserSummaryDto> items,
        int page,
        int size,
        long totalItems,
        int totalPages,
        AdminUserStatsDto stats
    ) {}

    public record AdminUserStatusUpdateRequest(
        @NotBlank String status,
        @NotBlank @Size(max = 300) String reason
    ) {}

    // ---- Destination & Category Management (T085) ----

    public record AdminDestinationUpsertRequest(
        @NotBlank @Size(max = 160) String name,
        @Size(max = 160) String slug,
        @Size(max = 400) String shortDescription,
        @Size(max = 4000) String description,
        @NotBlank @Size(max = 60) String region,
        @NotBlank @Size(max = 80) String province,
        @NotBlank @Size(max = 80) String category,
        @Size(max = 400) String tagsCsv,
        @Size(max = 250) String address,
        @DecimalMin("-90.0") @DecimalMax("90.0") Double latitude,
        @DecimalMin("-180.0") @DecimalMax("180.0") Double longitude,
        @Min(0) Long estimatedMinCostVnd,
        @Min(0) Long estimatedMaxCostVnd,
        @Min(15) @Max(1440) Integer suggestedDurationMinutes,
        @Size(max = 500) String coverImageUrl,
        @Size(max = 500) String websiteUrl,
        @Size(max = 500) String sourceUrl
    ) {}

    public record AdminDestinationStatsDto(
        long totalDestinations,
        long activeDestinations,
        long hiddenDestinations,
        long archivedDestinations,
        long verifiedDestinations,
        long unverifiedDestinations
    ) {}

    public record AdminDestinationPageDto(
        List<vn.tripmate.destination.entity.Destination> items,
        int page,
        int size,
        long totalItems,
        int totalPages,
        List<String> provinces,
        AdminDestinationStatsDto stats
    ) {}

    public record AdminStatusReasonRequest(
        @NotBlank String status,
        @Size(max = 300) String reason
    ) {}

    public record AdminVerificationUpdateRequest(
        @NotBlank String verificationStatus,
        @Size(max = 500) String sourceUrl,
        @Size(max = 300) String reason
    ) {}

    public record AdminCategoryUpsertRequest(
        @NotBlank @Size(max = 80) String name,
        Integer displayOrder,
        Boolean active
    ) {}

    public record AdminCategoryDto(
        Long id,
        String name,
        int displayOrder,
        boolean active,
        long destinationCount,
        Instant updatedAt
    ) {}

    // ---- Community Moderation (T086) ----

    public record AdminModerationReportDto(
        Long reportId,
        Long postId,
        String postTitle,
        String postStatus,
        String reason,
        String status,
        Long reviewedByUserId,
        Instant reviewedAt,
        String resolution,
        Instant createdAt
    ) {}

    public record AdminModerationDecisionRequest(
        @NotBlank String reportStatus,
        String postStatus,
        @NotBlank @Size(max = 400) String resolution
    ) {}

    // ---- AI Config, Prompt Versions & Credit Adjustments (T087 & T088) ----

    public record PromptVersionInfoDto(
        String promptType,
        String version,
        String description,
        String status,
        String managedBy
    ) {}

    public record AdminAiConfigurationDto(
        String provider,
        String model,
        String apiKeyStatus,
        boolean aiEnabled,
        int timeoutSeconds,
        int maxOutputTokens,
        int dailyRequestLimit,
        int globalDailyLimit,
        int defaultCredits,
        int maxTripDays,
        boolean maintenanceMode,
        boolean registrationEnabled,
        List<PromptVersionInfoDto> promptVersions
    ) {}

    public record AdminAiConfigurationPatchRequest(
        Boolean aiEnabled,
        @Min(1024) @Max(8192) Integer maxOutputTokens,
        @Min(1) @Max(500) Integer dailyRequestLimit,
        @Min(1) @Max(50000) Integer globalDailyLimit,
        @Min(1) @Max(30) Integer maxTripDays,
        Boolean maintenanceMode,
        Boolean registrationEnabled,
        @Size(max = 300) String reason
    ) {}

    public record AdminCreditAdjustmentRequest(
        @NotNull Long userId,
        @NotNull Integer adjustmentAmount,
        @NotBlank String adjustmentType,
        @NotBlank @Size(max = 300) String reason,
        @NotBlank @Size(max = 80) String idempotencyKey
    ) {}

    public record AdminCreditAdjustmentResponse(
        String transactionId,
        Long userId,
        int balanceBefore,
        int balanceAfter,
        int adjustmentAmount,
        String adjustmentType,
        boolean idempotentReplay
    ) {}

    public record AdminAiUsageRowDto(
        String id,
        Long userId,
        String operationType,
        String provider,
        String model,
        String status,
        int inputTokens,
        int outputTokens,
        int totalTokens,
        int creditsUsed,
        long latencyMs,
        BigDecimal estimatedCostUsd,
        Instant createdAt
    ) {}

    public record AdminAiFreeTierQuotaDto(
        String provider,
        String model,
        boolean freeTierPriority,
        int globalDailyLimit,
        int globalDailyUsed,
        int globalDailyRemaining,
        int globalRpmLimit,
        int globalRpmUsed,
        int globalRpmRemaining,
        int chatDailyLimitPerUser,
        String resetZone,
        Instant nextDailyResetAt,
        boolean cooldownActive,
        Instant cooldownEndsAt,
        long privateCacheHits,
        long provider429Count
    ) {}

    public record AdminAiUsageSummaryDto(
        long totalRequests,
        long succeededRequests,
        long failedRequests,
        double errorRatePercent,
        long totalInputTokens,
        long totalOutputTokens,
        long totalTokens,
        double averageLatencyMs,
        long totalCreditsConsumed,
        BigDecimal estimatedProviderCostUsd,
        Map<String, Long> byOperationType,
        String costDisclaimer,
        AdminAiFreeTierQuotaDto freeTierQuota
    ) {}

    public record AdminCreditOverviewDto(
        long totalCreditsGranted,
        long totalCreditsUsed,
        long totalCreditsRefunded,
        long totalCurrentBalance,
        long initializedWallets,
        long totalTransactions
    ) {}

    public record AdminCreditTransactionRowDto(
        String id,
        Long userId,
        String userName,
        String userEmail,
        String requestId,
        String transactionType,
        int amount,
        int balanceBefore,
        int balanceAfter,
        String description,
        String referenceId,
        Instant createdAt
    ) {}

    public record AdminCreditTransactionPageDto(
        List<AdminCreditTransactionRowDto> items,
        int page,
        int size,
        long totalItems,
        int totalPages
    ) {}

    // ---- System Health & Audit Log (T089 / Phase 17.1B) ----

    public record AdminSystemHealthDto(
        String backendStatus,
        String databaseStatus,
        long dbLatencyMs,
        long uptimeSeconds,
        long jvmUsedMemoryMb,
        long jvmTotalMemoryMb,
        long jvmMaxMemoryMb,
        Double cpuLoadPercent,
        int availableProcessors,
        Long diskUsableMb,
        Long diskTotalMb,
        String javaVersion,
        String aiProviderName,
        String aiApiKeyStatus,
        String aiProviderHealthState,
        boolean aiEnabled,
        boolean maintenanceMode,
        Instant checkedAt
    ) {}

    public record AdminAuditLogDto(
        Long id,
        Long actorUserId,
        String actionType,
        String resourceType,
        String resourceId,
        String result,
        String reason,
        String requestId,
        String metadataJson,
        Instant createdAt
    ) {}

    public record AdminActorOptionDto(
        Long userId,
        String name,
        String email
    ) {}

    public record AdminAuditLogItemDto(
        Long id,
        Long actorUserId,
        String actorName,
        String actorEmail,
        String actionType,
        String resourceType,
        String resourceId,
        String result,
        String reason,
        String requestId,
        String metadataJson,
        Instant createdAt
    ) {}

    public record AdminAuditLogPageDto(
        List<AdminAuditLogItemDto> items,
        int page,
        int size,
        long totalItems,
        int totalPages,
        List<AdminActorOptionDto> actors,
        List<String> actionTypes,
        List<String> resourceTypes,
        List<String> results
    ) {}
}
