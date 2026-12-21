package vn.tripmate.trip;

import java.time.LocalDate;

public record TripDto(
    Long id,
    String title,
    String description,
    String destination,
    LocalDate startDate,
    LocalDate endDate,
    int travelerCount,
    long budgetVnd,
    long spentVnd,
    int memberCount,
    int activityCount,
    int checklistDone,
    int checklistTotal
) {
    public static TripDto from(Trip t) {
        return new TripDto(
            t.getId(), t.getTitle(), t.getDescription(), t.getDestination(),
            t.getStartDate(), t.getEndDate(), t.getTravelerCount(),
            t.getBudgetVnd(), 0L, 1, 0, 0, 0
        );
    }

    public static TripDto from(Trip t, long spentVnd, int memberCount, int activityCount, int checklistDone, int checklistTotal) {
        return new TripDto(
            t.getId(), t.getTitle(), t.getDescription(), t.getDestination(),
            t.getStartDate(), t.getEndDate(), t.getTravelerCount(),
            t.getBudgetVnd(), spentVnd, memberCount, activityCount, checklistDone, checklistTotal
        );
    }
}
