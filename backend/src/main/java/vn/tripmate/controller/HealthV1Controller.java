package vn.tripmate.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.tripmate.common.ApiResponse;
import vn.tripmate.dto.HealthStatusDto;
import vn.tripmate.service.SystemHealthService;

@RestController
@RequestMapping("/api/v1/health")
public class HealthV1Controller {
    private final SystemHealthService systemHealthService;

    public HealthV1Controller(SystemHealthService systemHealthService) {
        this.systemHealthService = systemHealthService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<HealthStatusDto>> health() {
        HealthStatusDto status = systemHealthService.checkHealth();
        HttpStatus httpStatus = "UP".equals(status.status()) ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE;
        String message = "UP".equals(status.status())
            ? "TripMate API is running"
            : "TripMate API is degraded (database unavailable)";
        return ResponseEntity.status(httpStatus).body(ApiResponse.ok(message, status));
    }
}
