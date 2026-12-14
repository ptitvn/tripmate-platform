package vn.tripmate.ai.dto;

import java.util.List;
import java.util.Map;

public record AiItineraryBudgetDto(
    String currency,
    long requestedBudget,
    long optionEstimatedCost,
    long estimatedTotalCost,
    long estimatedCostPerPerson,
    long remainingBudget,
    long budgetDifferenceFromOption,
    String budgetDifferenceExplanation,
    int budgetUsagePercent,
    boolean overBudget,
    long accommodation,
    long outboundTransport,
    long localTransport,
    long food,
    long attractions,
    long entertainment,
    long shopping,
    long other,
    long reserve,
    List<DailyBudgetItem> dailyTotals,
    Map<String, Long> categoryBreakdown,
    List<String> costBasisNotes
) {
    public record DailyBudgetItem(int dayNumber, String date, long estimatedCost) {}
}
