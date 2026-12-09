package vn.tripmate.settlement;

import java.util.List;

public record SettlementSummaryDto(
    long totalSpentVnd,
    long remainingVnd,
    List<MemberBalanceDto> balances,
    List<SettlementTransferDto> transfers
) {}
