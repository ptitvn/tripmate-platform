package vn.tripmate.trip;

import vn.tripmate.checklist.ChecklistItemDto;
import vn.tripmate.expense.ExpenseDto;
import vn.tripmate.itinerary.ActivityDto;
import vn.tripmate.member.MemberDto;
import vn.tripmate.settlement.SettlementSummaryDto;
import java.time.LocalDate;
import java.util.List;

public record TripDetailDto(
    Long id,
    String title,
    String description,
    String destination,
    LocalDate startDate,
    LocalDate endDate,
    int travelerCount,
    long budgetVnd,
    List<MemberDto> members,
    List<ActivityDto> activities,
    List<ExpenseDto> expenses,
    List<ChecklistItemDto> checklist,
    SettlementSummaryDto settlement
) {}
