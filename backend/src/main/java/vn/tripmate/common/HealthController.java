package vn.tripmate.common;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.tripmate.dto.HealthStatusDto;
import vn.tripmate.service.SystemHealthService;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
public class HealthController {
    private final SystemHealthService systemHealthService;

    public HealthController(SystemHealthService systemHealthService) {
        this.systemHealthService = systemHealthService;
    }

    @GetMapping("/api/health")
    public ResponseEntity<Map<String, Object>> health() {
        HealthStatusDto dto = systemHealthService.checkHealth();
        boolean up = "UP".equals(dto.status()) && "UP".equals(dto.database());
        HttpStatus httpStatus = up ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE;

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", dto.status());
        body.put("service", dto.service());
        body.put("version", dto.version());
        body.put("database", dto.database());
        body.put("databaseProduct", dto.databaseProduct());
        body.put("success", up);
        body.put("message", up ? "TripMate API is running" : "TripMate API degraded (database unavailable)");
        body.put("data", dto);
        body.put("timestamp", Instant.now().toString());
        return ResponseEntity.status(httpStatus).body(body);
    }

    @GetMapping("/api/health/liveness")
    public ResponseEntity<Map<String, Object>> liveness() {
        return ResponseEntity.ok(Map.of(
            "status", "UP",
            "check", "liveness",
            "timestamp", Instant.now().toString()
        ));
    }

    @GetMapping("/api/health/readiness")
    public ResponseEntity<Map<String, Object>> readiness() {
        HealthStatusDto dto = systemHealthService.checkHealth();
        boolean ready = "UP".equals(dto.status()) && "UP".equals(dto.database());
        return ResponseEntity.status(ready ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE)
            .body(Map.of(
                "status", ready ? "UP" : "DOWN",
                "check", "readiness",
                "database", dto.database(),
                "timestamp", Instant.now().toString()
            ));
    }
}
