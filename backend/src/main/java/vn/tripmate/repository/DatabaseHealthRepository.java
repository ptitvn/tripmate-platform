package vn.tripmate.repository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Repository;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.sql.PreparedStatement;
import java.sql.ResultSet;

@Repository
public class DatabaseHealthRepository {
    private static final Logger log = LoggerFactory.getLogger(DatabaseHealthRepository.class);
    private final DataSource dataSource;

    public DatabaseHealthRepository(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    public record DatabaseProbeResult(boolean healthy, String productName, String productVersion) {}

    public DatabaseProbeResult probe() {
        try (Connection connection = dataSource.getConnection();
             PreparedStatement ps = connection.prepareStatement("SELECT 1");
             ResultSet rs = ps.executeQuery()) {
            boolean ok = rs.next() && rs.getInt(1) == 1;
            DatabaseMetaData meta = connection.getMetaData();
            return new DatabaseProbeResult(ok, meta.getDatabaseProductName(), meta.getDatabaseProductVersion());
        } catch (Exception ex) {
            log.error("Database connectivity probe failed", ex);
            return new DatabaseProbeResult(false, "UNKNOWN", "N/A");
        }
    }
}
