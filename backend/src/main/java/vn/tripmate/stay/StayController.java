package vn.tripmate.stay;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import vn.tripmate.account.AccountService;
import vn.tripmate.trip.*;
import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/trips/{tripId}/stays")
public class StayController {
    private final TripRepository trips;
    private final StayRepository stays;
    private final AccountService accounts;

    public StayController(TripRepository trips, StayRepository stays, AccountService accounts) {
        this.trips = trips;
        this.stays = stays;
        this.accounts = accounts;
    }

    private Trip owned(Principal p, Long tripId) {
        return trips.findByIdAndOwnerId(tripId, accounts.getByEmail(p.getName()).getId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chuyến đi."));
    }

    private Stay find(Long tripId, Long id) {
        return stays.findByIdAndTrip_Id(id, tripId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chỗ ở."));
    }

    static void validate(StayRequest r) {
        if (!r.checkOut().isAfter(r.checkIn())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ngày trả phòng phải sau ngày nhận phòng.");
        }
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<StayDto> list(Principal p, @PathVariable Long tripId) {
        owned(p, tripId);
        return stays.findAllByTrip_IdOrderByCheckInAscIdAsc(tripId).stream().map(Stay::dto).toList();
    }

    @PostMapping
    @Transactional
    @ResponseStatus(HttpStatus.CREATED)
    public StayDto create(Principal p, @PathVariable Long tripId, @Valid @RequestBody StayRequest r) {
        Trip trip = owned(p, tripId);
        validate(r);
        return stays.save(new Stay(trip, r)).dto();
    }

    @PutMapping("/{id}")
    @Transactional
    public StayDto update(Principal p, @PathVariable Long tripId, @PathVariable Long id, @Valid @RequestBody StayRequest r) {
        owned(p, tripId);
        validate(r);
        Stay s = find(tripId, id);
        s.update(r);
        return s.dto();
    }

    @DeleteMapping("/{id}")
    @Transactional
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Principal p, @PathVariable Long tripId, @PathVariable Long id) {
        owned(p, tripId);
        stays.delete(find(tripId, id));
    }
}
