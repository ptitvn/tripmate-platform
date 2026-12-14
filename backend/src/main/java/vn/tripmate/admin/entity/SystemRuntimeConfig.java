package vn.tripmate.admin.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "system_runtime_config")
public class SystemRuntimeConfig {
    @Id
    @Column(name = "config_key", nullable = false, length = 80)
    private String configKey;

    @Column(name = "config_value", nullable = false, length = 255)
    private String configValue;

    @Column(name = "updated_by_user_id")
    private Long updatedByUserId;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    protected SystemRuntimeConfig() {}

    public SystemRuntimeConfig(String configKey, String configValue, Long updatedByUserId) {
        this.configKey = configKey;
        this.configValue = configValue;
        this.updatedByUserId = updatedByUserId;
        this.updatedAt = Instant.now();
    }

    public void update(String configValue, Long updatedByUserId) {
        this.configValue = configValue;
        this.updatedByUserId = updatedByUserId;
        this.updatedAt = Instant.now();
    }

    public String getConfigKey() { return configKey; }
    public String getConfigValue() { return configValue; }
    public Long getUpdatedByUserId() { return updatedByUserId; }
    public Instant getUpdatedAt() { return updatedAt; }
}
