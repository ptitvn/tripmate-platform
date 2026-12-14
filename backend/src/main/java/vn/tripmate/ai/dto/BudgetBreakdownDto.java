package vn.tripmate.ai.dto;

public record BudgetBreakdownDto(
    long accommodation,
    long transportation,
    long food,
    long attractions,
    long entertainment,
    long shopping,
    long other,
    long reserve
) {
    public long total() {
        return Math.max(0L, accommodation)
            + Math.max(0L, transportation)
            + Math.max(0L, food)
            + Math.max(0L, attractions)
            + Math.max(0L, entertainment)
            + Math.max(0L, shopping)
            + Math.max(0L, other)
            + Math.max(0L, reserve);
    }
}
