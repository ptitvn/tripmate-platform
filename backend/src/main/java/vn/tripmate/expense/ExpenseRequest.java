package vn.tripmate.expense;

import jakarta.validation.constraints.*;
import java.util.List;

public record ExpenseRequest(
    @NotBlank @Size(max = 120) String title,
    @NotNull @Min(1) @Max(1000000000000L) Long amountVnd,
    @NotNull Long payerMemberId,
    @NotEmpty List<@NotNull Long> participantMemberIds
) {}
