package vn.tripmate.settlement;

public record SettlementTransferDto(Long fromMemberId, String fromName, Long toMemberId, String toName, long amountVnd) {}
