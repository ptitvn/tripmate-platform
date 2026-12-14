package vn.tripmate.dto;

public record HealthStatusDto(
    String status,
    String service,
    String version,
    String database,
    String databaseProduct
) {}
