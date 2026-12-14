package vn.tripmate.ai.dto;

import java.util.List;

public record TravelOptionDto(
    String optionId,
    String title,
    String description,
    String travelStyle,
    String pace,
    String restLevel,
    List<String> highlights,
    long estimatedTotalCost,
    long estimatedCostPerPerson,
    BudgetBreakdownDto budgetBreakdown,
    List<String> suggestedActivities,
    List<String> dailyOverview,
    List<String> advantages,
    List<String> tradeOffs,
    List<String> matchingReasons,
    List<String> warnings
) {}
