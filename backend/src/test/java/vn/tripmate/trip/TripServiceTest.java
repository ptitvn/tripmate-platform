package vn.tripmate.trip;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDate;
import static org.junit.jupiter.api.Assertions.*;

class TripServiceTest {
    @Test
    void rejectsReversedDates() {
        assertThrows(ResponseStatusException.class, () ->
            TripService.validateDates(new TripRequest("A", "Hà Nội", LocalDate.of(2027, 1, 2), LocalDate.of(2027, 1, 1), 0L)));
    }

    @Test
    void acceptsSameDay() {
        assertDoesNotThrow(() ->
            TripService.validateDates(new TripRequest("A", "Hà Nội", LocalDate.of(2027, 1, 1), LocalDate.of(2027, 1, 1), 100000L)));
    }

    @Test
    void rejectsMoreThan31Days() {
        assertThrows(ResponseStatusException.class, () ->
            TripService.validateDates(new TripRequest("A", "Hà Nội", LocalDate.of(2027, 1, 1), LocalDate.of(2027, 2, 1), 100000L)));
    }
}
