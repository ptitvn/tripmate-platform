package vn.tripmate.stay;

import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;
import static org.junit.jupiter.api.Assertions.*;

class StayValidationTest {
    @Test
    void rejectsSameDay() {
        var d = LocalDate.of(2027, 1, 1);
        assertThrows(ResponseStatusException.class, () ->
            StayController.validate(new StayRequest("A", "B", d, d, "OTHER", "PLANNED", 0L)));
    }

    @Test
    void acceptsOneNight() {
        var d = LocalDate.of(2027, 1, 1);
        assertDoesNotThrow(() ->
            StayController.validate(new StayRequest("A", "B", d, d.plusDays(1), "OTHER", "PLANNED", 0L)));
    }
}
