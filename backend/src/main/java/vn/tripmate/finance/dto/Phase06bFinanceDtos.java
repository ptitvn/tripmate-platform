package vn.tripmate.finance.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public final class Phase06bFinanceDtos {
    private Phase06bFinanceDtos() {}

    public static final List<String> VALID_CATEGORIES = List.of(
        "TRANSPORTATION", "ACCOMMODATION", "FOOD", "ATTRACTION",
        "ENTERTAINMENT", "SHOPPING", "HEALTH", "OTHER"
    );

    public static final List<String> VALID_SPLIT_METHODS = List.of(
        "EQUAL", "EXACT_AMOUNT", "PERCENTAGE", "SHARES"
    );

    public static final List<String> VALID_PAYMENT_METHODS = List.of(
        "CASH", "BANK_TRANSFER", "E_WALLET", "OTHER"
    );

    // ---- Budget DTOs ----

    public record TripBudgetUpdateRequest(
        @NotNull @Min(0) Long totalBudgetVnd,
        @Min(0) Long reserveBudgetVnd,
        String currency
    ) {}

    public record BudgetAllocationItemRequest(
        @NotBlank String category,
        @NotNull @Min(0) Long allocatedAmountVnd,
        @Size(max = 300) String notes
    ) {}

    public record BudgetAllocationsUpdateRequest(
        @NotNull @Valid List<BudgetAllocationItemRequest> allocations
    ) {}

    public record BudgetAllocationDto(
        String category,
        long allocatedAmountVnd,
        long actualSpentVnd,
        long remainingVnd,
        boolean overbudget,
        long overbudgetAmountVnd,
        String notes
    ) {}

    public record TripBudgetDto(
        Long tripId,
        long totalBudgetVnd,
        long aiBaselineBudgetVnd,
        long reserveBudgetVnd,
        String currency,
        long version,
        Instant updatedAt
    ) {}

    public record BudgetSummaryDto(
        Long tripId,
        String currency,
        long totalBudgetVnd,
        long aiBaselineBudgetVnd,
        long reserveBudgetVnd,
        long totalAllocatedVnd,
        long unallocatedBudgetVnd,
        boolean allocationExceedsTotal,
        long estimatedTripCostVnd,
        long actualExpensesVnd,
        long remainingBudgetVnd,
        double budgetUsagePercent,
        boolean overbudget,
        long overbudgetAmountVnd,
        List<BudgetAllocationDto> categories,
        List<String> overbudgetCategories,
        List<DailySpendDto> dailySpend,
        List<String> warnings
    ) {}

    public record DailySpendDto(
        LocalDate date,
        long amountVnd,
        int expenseCount
    ) {}

    // ---- Expense & Split DTOs ----

    public record SplitParticipantInput(
        @NotNull Long memberId,
        Long exactAmountVnd,
        Double percentage,
        Integer shares
    ) {}

    public record ExpenseUpsertRequest(
        @NotBlank @Size(max = 160) String title,
        @Size(max = 2000) String description,
        @NotBlank String category,
        @NotNull @Min(1) Long amountVnd,
        String currency,
        @NotNull Long paidByMemberId,
        LocalDate expenseDate,
        @NotBlank String splitMethod,
        @NotEmpty @Valid List<SplitParticipantInput> participants,
        Long relatedActivityId,
        Long relatedAccommodationId,
        @Size(max = 500) String receiptUrl,
        @Size(max = 80) String idempotencyKey
    ) {}

    public record SplitPreviewRequest(
        @NotNull @Min(1) Long amountVnd,
        String currency,
        @NotBlank String splitMethod,
        @NotEmpty @Valid List<SplitParticipantInput> participants
    ) {}

    public record ExpenseSplitDto(
        Long memberId,
        String memberName,
        long owedAmountVnd,
        Double percentage,
        Integer shares
    ) {}

    public record SplitPreviewResponse(
        long totalAmountVnd,
        String currency,
        String splitMethod,
        long sumOwedVnd,
        List<ExpenseSplitDto> splits
    ) {}

    public record FinanceExpenseDto(
        Long id,
        Long tripId,
        String title,
        String description,
        String category,
        long amountVnd,
        String currency,
        Long paidByMemberId,
        String paidByMemberName,
        LocalDate expenseDate,
        String splitMethod,
        Long relatedActivityId,
        Long relatedAccommodationId,
        String receiptUrl,
        String status,
        long version,
        Instant createdAt,
        Instant updatedAt,
        List<ExpenseSplitDto> splits,
        String settlementAdjustmentWarning
    ) {}

    public record ExpensePageDto(
        List<FinanceExpenseDto> items,
        int page,
        int size,
        long totalItems,
        int totalPages,
        long filteredTotalVnd
    ) {}

    public record ExpenseSummaryDto(
        Long tripId,
        String currency,
        long totalActiveExpensesVnd,
        int activeExpenseCount,
        int cancelledExpenseCount,
        long averagePerMemberVnd,
        Map<String, Long> byCategory,
        List<DailySpendDto> byDate
    ) {}

    // ---- Balances, Debt Simplification & Settlements ----

    public record MemberFinanceBalanceDto(
        Long memberId,
        String memberName,
        Long linkedUserId,
        long totalPaidVnd,
        long totalOwedVnd,
        long confirmedSettlementsPaidVnd,
        long confirmedSettlementsReceivedVnd,
        long netBalanceVnd,
        String standing
    ) {}

    public record DebtTransferSuggestionDto(
        Long fromMemberId,
        String fromMemberName,
        Long toMemberId,
        String toMemberName,
        long amountVnd,
        String currency
    ) {}

    public record TripBalancesResponse(
        Long tripId,
        String currency,
        long totalExpensesVnd,
        long netBalanceCheckSumVnd,
        List<MemberFinanceBalanceDto> members,
        List<DebtTransferSuggestionDto> suggestions,
        String simplificationNote
    ) {}

    public record SettlementCreateRequest(
        @NotNull Long fromMemberId,
        @NotNull Long toMemberId,
        @NotNull @Min(1) Long amountVnd,
        String currency,
        @NotBlank String paymentMethod,
        @Size(max = 160) String paymentReference,
        @Size(max = 400) String notes,
        @Size(max = 80) String idempotencyKey
    ) {}

    public record SettlementDto(
        Long id,
        Long tripId,
        Long fromMemberId,
        String fromMemberName,
        Long toMemberId,
        String toMemberName,
        long amountVnd,
        String currency,
        String paymentMethod,
        String paymentReference,
        String notes,
        String status,
        Long createdByUserId,
        Long confirmedByUserId,
        Instant paidAt,
        Instant confirmedAt,
        long version,
        String balanceChangeWarning
    ) {}

    // ---- AI Financial Context (T069) ----

    public record UnlockedActivityRef(
        Long activityId,
        LocalDate date,
        String title,
        String category,
        long estimatedCostVnd
    ) {}

    public record AiFinancialContextDto(
        Long tripId,
        String currency,
        long totalBudgetVnd,
        long actualExpensesVnd,
        long estimatedRemainingActivitiesCostVnd,
        long availableBudgetVnd,
        List<String> overbudgetCategories,
        List<UnlockedActivityRef> unlockedUpcomingActivities,
        String privacyNote
    ) {}
}
