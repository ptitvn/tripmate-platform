package vn.tripmate.mapper;

import org.springframework.stereotype.Component;
import vn.tripmate.dto.HealthStatusDto;
import vn.tripmate.repository.DatabaseHealthRepository.DatabaseProbeResult;

@Component
public class HealthMapper {
    public HealthStatusDto toDto(String serviceName, String version, DatabaseProbeResult probe) {
        String overallStatus = probe.healthy() ? "UP" : "DEGRADED";
        String dbStatus = probe.healthy() ? "UP" : "DOWN";
        return new HealthStatusDto(overallStatus, serviceName, version, dbStatus, probe.productName());
    }
}
