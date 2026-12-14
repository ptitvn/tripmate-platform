package vn.tripmate.ai.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.List;

public record TravelPreferencesRequest(
    @Size(max = 120) String origin,
    @Size(max = 120) String destination,
    boolean undecidedDestination,
    @NotNull(message = "Vui lòng chọn ngày khởi hành.") LocalDate startDate,
    @NotNull(message = "Vui lòng chọn ngày kết thúc.") LocalDate endDate,
    @Min(value = 1, message = "Số người phải từ 1 trở lên.") @Max(value = 30, message = "Số người tối đa là 30.") int travelerCount,
    @Min(value = 0, message = "Ngân sách tổng không được âm.") @Max(value = 10000000000L) Long totalBudgetVnd,
    @Min(value = 0, message = "Ngân sách mỗi người không được âm.") @Max(value = 1000000000L) Long budgetPerPersonVnd,
    @Size(max = 40) String companionType,
    @Min(0) @Max(20) Integer childrenCount,
    @Min(0) @Max(20) Integer seniorsCount,
    @Size(max = 40) String personalityStyle,
    @Size(max = 20) List<@Size(max = 60) String> interests,
    @Size(max = 200) String otherInterests,
    @Size(max = 40) String pace,
    @Size(max = 40) String crowdPreference,
    @Size(max = 120) String restPriority,
    @Size(max = 40) String spendingStyle,
    @Size(max = 10) List<@Size(max = 40) String> priorityCategories,
    Boolean includeReserve,
    @Size(max = 10) List<@Size(max = 40) String> accommodationTypes,
    @Size(max = 10) List<@Size(max = 40) String> transportModes,
    @Size(max = 200) String favoriteFoods,
    Boolean vegetarian,
    @Size(max = 200) String dietaryRestrictions,
    @Size(max = 200) String mobilityNeeds,
    @Size(max = 250) String mustVisitPlaces,
    @Size(max = 250) String avoidPlaces,
    @Size(max = 400) String extraNotes,
    @Size(max = 80) String idempotencyKey
) {
    public long resolveEffectiveTotalBudget() {
        if (totalBudgetVnd != null && totalBudgetVnd > 0) return totalBudgetVnd;
        if (budgetPerPersonVnd != null && budgetPerPersonVnd > 0) return budgetPerPersonVnd * Math.max(1, travelerCount);
        return 0L;
    }
}
