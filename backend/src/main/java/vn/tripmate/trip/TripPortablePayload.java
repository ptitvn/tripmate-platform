package vn.tripmate.trip;

import java.time.LocalDate;
import java.util.List;

public record TripPortablePayload(
    Object id,
    String title,
    String name,
    String destination,
    LocalDate startDate,
    LocalDate start,
    LocalDate endDate,
    LocalDate end,
    Long budgetVnd,
    Long budget,
    List<PortableMember> members,
    List<PortableActivity> activities,
    List<PortableExpense> expenses,
    List<PortableChecklist> checklist,
    List<PortableStay> stays
) {
    public record PortableMember(Object id, String name) {}
    public record PortableActivity(LocalDate date, String time, String title, String place, String note) {}
    public record PortableExpense(
        String title,
        Long amountVnd,
        Long amount,
        Object payerMemberId,
        Object payer,
        List<Object> participantMemberIds,
        List<Object> people
    ) {}
    public record PortableChecklist(String title, Boolean done) {}
    public record PortableStay(String name, String address, LocalDate checkIn, LocalDate checkOut, String provider, String status, Long costVnd) {}

    public String resolvedTitle() { return title != null && !title.isBlank() ? title : name; }
    public LocalDate resolvedStart() { return startDate != null ? startDate : start; }
    public LocalDate resolvedEnd() { return endDate != null ? endDate : end; }
    public Long resolvedBudget() { return budgetVnd != null ? budgetVnd : budget; }
}
