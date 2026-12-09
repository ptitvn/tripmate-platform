package vn.tripmate.trip;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import vn.tripmate.account.AccountService;
import vn.tripmate.checklist.ChecklistCreateRequest;
import vn.tripmate.checklist.ChecklistUpdateRequest;
import vn.tripmate.expense.ExpenseRequest;
import vn.tripmate.itinerary.ActivityRequest;
import vn.tripmate.member.MemberRequest;
import vn.tripmate.settlement.SettlementSummaryDto;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/trips")
public class TripController {
    private final TripService trips;
    private final AccountService accounts;

    public TripController(TripService trips, AccountService accounts) {
        this.trips = trips;
        this.accounts = accounts;
    }

    private Long owner(Principal p) {
        return accounts.getByEmail(p.getName()).getId();
    }

    @GetMapping
    public List<TripDto> list(Principal p) { return trips.list(owner(p)); }

    @GetMapping("/{id}")
    public TripDetailDto get(Principal p, @PathVariable Long id) { return trips.getDetail(owner(p), id); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TripDto create(Principal p, @Valid @RequestBody TripRequest input) { return trips.create(owner(p), input); }

    @PostMapping("/sample")
    @ResponseStatus(HttpStatus.CREATED)
    public TripDetailDto createSample(Principal p) { return trips.createSample(owner(p)); }

    @PostMapping("/import")
    @ResponseStatus(HttpStatus.CREATED)
    public TripDetailDto importTrip(Principal p, @RequestBody TripPortablePayload payload) { return trips.importTrip(owner(p), payload); }

    @GetMapping("/{id}/export")
    public Map<String, Object> exportTrip(Principal p, @PathVariable Long id) { return trips.exportTrip(owner(p), id); }

    @PutMapping("/{id}")
    public TripDetailDto update(Principal p, @PathVariable Long id, @Valid @RequestBody TripRequest input) { return trips.update(owner(p), id, input); }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Principal p, @PathVariable Long id) { trips.delete(owner(p), id); }

    // --- Members ---
    @PostMapping("/{id}/members")
    @ResponseStatus(HttpStatus.CREATED)
    public TripDetailDto addMember(Principal p, @PathVariable Long id, @Valid @RequestBody MemberRequest req) {
        return trips.addMember(owner(p), id, req);
    }

    @PutMapping("/{id}/members/{memberId}")
    public TripDetailDto updateMember(Principal p, @PathVariable Long id, @PathVariable Long memberId, @Valid @RequestBody MemberRequest req) {
        return trips.updateMember(owner(p), id, memberId, req);
    }

    @DeleteMapping("/{id}/members/{memberId}")
    public TripDetailDto deleteMember(Principal p, @PathVariable Long id, @PathVariable Long memberId) {
        return trips.deleteMember(owner(p), id, memberId);
    }

    // --- Activities ---
    @PostMapping("/{id}/activities")
    @ResponseStatus(HttpStatus.CREATED)
    public TripDetailDto addActivity(Principal p, @PathVariable Long id, @Valid @RequestBody ActivityRequest req) {
        return trips.addActivity(owner(p), id, req);
    }

    @PostMapping("/{id}/activities/batch")
    @ResponseStatus(HttpStatus.CREATED)
    public TripDetailDto addActivitiesBatch(Principal p, @PathVariable Long id, @Valid @RequestBody List<ActivityRequest> batch) {
        return trips.addActivitiesBatch(owner(p), id, batch);
    }

    @PutMapping("/{id}/activities/{activityId}")
    public TripDetailDto updateActivity(Principal p, @PathVariable Long id, @PathVariable Long activityId, @Valid @RequestBody ActivityRequest req) {
        return trips.updateActivity(owner(p), id, activityId, req);
    }

    @DeleteMapping("/{id}/activities/{activityId}")
    public TripDetailDto deleteActivity(Principal p, @PathVariable Long id, @PathVariable Long activityId) {
        return trips.deleteActivity(owner(p), id, activityId);
    }

    // --- Expenses & Settlements ---
    @PostMapping("/{id}/expenses")
    @ResponseStatus(HttpStatus.CREATED)
    public TripDetailDto addExpense(Principal p, @PathVariable Long id, @Valid @RequestBody ExpenseRequest req) {
        return trips.addExpense(owner(p), id, req);
    }

    @PutMapping("/{id}/expenses/{expenseId}")
    public TripDetailDto updateExpense(Principal p, @PathVariable Long id, @PathVariable Long expenseId, @Valid @RequestBody ExpenseRequest req) {
        return trips.updateExpense(owner(p), id, expenseId, req);
    }

    @DeleteMapping("/{id}/expenses/{expenseId}")
    public TripDetailDto deleteExpense(Principal p, @PathVariable Long id, @PathVariable Long expenseId) {
        return trips.deleteExpense(owner(p), id, expenseId);
    }

    @GetMapping("/{id}/settlements")
    public SettlementSummaryDto getSettlements(Principal p, @PathVariable Long id) {
        return trips.getSettlements(owner(p), id);
    }

    // --- Checklist ---
    @PostMapping("/{id}/checklist")
    @ResponseStatus(HttpStatus.CREATED)
    public TripDetailDto addChecklistItem(Principal p, @PathVariable Long id, @Valid @RequestBody ChecklistCreateRequest req) {
        return trips.addChecklistItem(owner(p), id, req);
    }

    @PatchMapping("/{id}/checklist/{itemId}")
    public TripDetailDto updateChecklistItem(Principal p, @PathVariable Long id, @PathVariable Long itemId, @Valid @RequestBody ChecklistUpdateRequest req) {
        return trips.updateChecklistItem(owner(p), id, itemId, req);
    }

    @DeleteMapping("/{id}/checklist/{itemId}")
    public TripDetailDto deleteChecklistItem(Principal p, @PathVariable Long id, @PathVariable Long itemId) {
        return trips.deleteChecklistItem(owner(p), id, itemId);
    }
}
