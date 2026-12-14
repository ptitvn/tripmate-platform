package vn.tripmate.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import vn.tripmate.dto.HealthStatusDto;
import vn.tripmate.mapper.HealthMapper;
import vn.tripmate.repository.DatabaseHealthRepository;

@Service
public class SystemHealthService {
    private final DatabaseHealthRepository databaseHealthRepository;
    private final HealthMapper healthMapper;
    private final String serviceName;
    private final String appVersion;

    public SystemHealthService(
        DatabaseHealthRepository databaseHealthRepository,
        HealthMapper healthMapper,
        @Value("${spring.application.name:tripmate-api}") String serviceName,
        @Value("${tripmate.app.version:0.1.0}") String appVersion
    ) {
        this.databaseHealthRepository = databaseHealthRepository;
        this.healthMapper = healthMapper;
        this.serviceName = serviceName;
        this.appVersion = appVersion;
    }

    public HealthStatusDto checkHealth() {
        var probe = databaseHealthRepository.probe();
        return healthMapper.toDto(serviceName, appVersion, probe);
    }
}
