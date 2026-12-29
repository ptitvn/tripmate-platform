package vn.tripmate.trip;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.checklist.*;
import vn.tripmate.expense.*;
import vn.tripmate.itinerary.*;
import vn.tripmate.member.*;
import vn.tripmate.settlement.SettlementCalculator;
import vn.tripmate.settlement.SettlementSummaryDto;
import vn.tripmate.stay.Stay;
import vn.tripmate.stay.StayRepository;
import vn.tripmate.finance.repository.FinanceExpenseRepository;
import vn.tripmate.finance.repository.FinanceExpenseSplitRepository;
import vn.tripmate.finance.repository.FinanceSettlementRepository;
import vn.tripmate.finance.service.TripBudgetInitializer;
import vn.tripmate.stay.StayRequest;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.regex.Pattern;

@Service
public class TripService {
    private static final Pattern TIME_PATTERN = Pattern.compile("^([01]\\d|2[0-3]):[0-5]\\d$");
    private static final long MAX_MONEY = 1_000_000_000_000L;

    private final TripRepository trips;
    private final MemberRepository members;
    private final ActivityRepository activities;
    private final ExpenseRepository expenses;
    private final ChecklistRepository checklist;
    private final StayRepository stays;
    private final TripBudgetInitializer budgetInitializer;
    private final UserRepository users;
    private final FinanceExpenseRepository financeExpenses;
    private final FinanceExpenseSplitRepository financeSplits;
    private final FinanceSettlementRepository financeSettlements;

    public TripService(
        TripRepository trips,
        MemberRepository members,
        ActivityRepository activities,
        ExpenseRepository expenses,
        ChecklistRepository checklist,
        StayRepository stays,
        TripBudgetInitializer budgetInitializer,
        UserRepository users,
        FinanceExpenseRepository financeExpenses,
        FinanceExpenseSplitRepository financeSplits,
        FinanceSettlementRepository financeSettlements
    ) {
        this.trips = trips;
        this.members = members;
        this.activities = activities;
        this.expenses = expenses;
        this.checklist = checklist;
        this.stays = stays;
        this.budgetInitializer = budgetInitializer;
        this.users = users;
        this.financeExpenses = financeExpenses;
        this.financeSplits = financeSplits;
        this.financeSettlements = financeSettlements;
    }

    private String resolveOwnerMemberName(Long ownerId) {
        String name = users.findById(ownerId)
            .map(UserAccount::getName)
            .filter(n -> n != null && !n.isBlank())
            .map(String::strip)
            .orElse("Bạn");
        return name.length() > 60 ? name.substring(0, 60) : name;
    }

    public static void validateDates(TripRequest r) {
        if (r.startDate() == null || r.endDate() == null || r.endDate().isBefore(r.startDate())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ngày kết thúc không được trước ngày bắt đầu.");
        }
        if (ChronoUnit.DAYS.between(r.startDate(), r.endDate()) > 30) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chuyến đi phải từ 1 đến 31 ngày.");
        }
    }

    public Trip findOwnedTrip(Long owner, Long id) {
        return trips.findByIdAndOwnerId(id, owner)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy chuyến đi."));
    }

    private List<TripMember> ensureMembers(Long tripId, Long ownerId) {
        List<TripMember> list = members.findAllByTripIdOrderByIdAsc(tripId);
        if (list.isEmpty()) {
            list = List.of(members.save(new TripMember(tripId, resolveOwnerMemberName(ownerId), ownerId)));
        }
        return list;
    }

    private TripDetailDto buildDetail(Trip t) {
        List<MemberDto> memberDtos = ensureMembers(t.getId(), t.getOwnerId()).stream().map(MemberDto::from).toList();
        Map<Long, String> memberNames = new HashMap<>();
        for (MemberDto m : memberDtos) memberNames.put(m.id(), m.name());

        List<ActivityDto> activityDtos = activities.findAllByTripIdOrderByActivityDateAscStartTimeAscIdAsc(t.getId())
            .stream().map(ActivityDto::from).toList();

        List<TripExpense> rawExpenses = expenses.findAllByTripIdOrderByIdAsc(t.getId());
        List<ExpenseDto> expenseDtos = rawExpenses.stream().map(e -> ExpenseDto.from(e, memberNames)).toList();

        List<ChecklistItemDto> checklistDtos = checklist.findAllByTripIdOrderByIdAsc(t.getId())
            .stream().map(ChecklistItemDto::from).toList();

        SettlementSummaryDto settlement = SettlementCalculator.calculate(t.getBudgetVnd(), memberDtos, rawExpenses);

        return new TripDetailDto(
            t.getId(), t.getTitle(), t.getDescription(), t.getDestination(),
            t.getStartDate(), t.getEndDate(), t.getTravelerCount(), t.getBudgetVnd(),
            memberDtos, activityDtos, expenseDtos, checklistDtos, settlement
        );
    }

    @Transactional(readOnly = true)
    public List<TripDto> list(Long owner) {
        return trips.findAllByOwnerIdOrderByIdDesc(owner).stream().map(t -> {
            long spent = expenses.findAllByTripIdOrderByIdAsc(t.getId()).stream().mapToLong(TripExpense::getAmountVnd).sum();
            int mCount = Math.max(1, (int) members.countByTripId(t.getId()));
            int aCount = (int) activities.countByTripId(t.getId());
            List<ChecklistItem> checks = checklist.findAllByTripIdOrderByIdAsc(t.getId());
            int cDone = (int) checks.stream().filter(ChecklistItem::isDone).count();
            return TripDto.from(t, spent, mCount, aCount, cDone, checks.size());
        }).toList();
    }

    @Transactional
    public TripDetailDto getDetail(Long owner, Long id) {
        return buildDetail(findOwnedTrip(owner, id));
    }

    @Transactional
    public TripDto create(Long owner, TripRequest r) {
        validateDates(r);
        Trip saved = trips.save(new Trip(owner, r));
        members.save(new TripMember(saved.getId(), resolveOwnerMemberName(owner), owner));
        budgetInitializer.initializeInCurrentTx(saved.getId(), saved.getBudgetVnd(), 0L);
        return TripDto.from(saved, 0L, 1, 0, 0, 0);
    }

    @Transactional
    public TripDetailDto createSample(Long owner) {
        LocalDate start = LocalDate.now();
        LocalDate end = start.plusDays(2);
        Trip saved = trips.save(new Trip(owner, new TripRequest("Đà Nẵng cùng bạn bè", "Đà Nẵng", start, end, 9_000_000L)));
        budgetInitializer.initializeInCurrentTx(saved.getId(), saved.getBudgetVnd(), 0L);
        TripMember m1 = members.save(new TripMember(saved.getId(), resolveOwnerMemberName(owner), owner));
        TripMember m2 = members.save(new TripMember(saved.getId(), "Minh"));
        TripMember m3 = members.save(new TripMember(saved.getId(), "Linh"));

        activities.save(new TripActivity(saved.getId(), start, "09:00", "Đến nơi và gửi hành lý", "Đà Nẵng", "Lịch mẫu, tự kiểm tra địa điểm."));
        activities.save(new TripActivity(saved.getId(), start, "16:00", "Dạo biển", "Biển Mỹ Khê, Đà Nẵng", "Kiểm tra thời tiết trước khi đi."));

        expenses.save(new TripExpense(saved.getId(), "Chi phí di chuyển mẫu", 900_000L, m1.getId(), List.of(m1.getId(), m2.getId(), m3.getId())));

        checklist.save(new ChecklistItem(saved.getId(), "Giấy tờ cá nhân", true));
        checklist.save(new ChecklistItem(saved.getId(), "Sạc điện thoại", false));
        checklist.save(new ChecklistItem(saved.getId(), "Kiểm tra thời tiết", false));

        return buildDetail(saved);
    }

    @Transactional
    public TripDetailDto update(Long owner, Long id, TripRequest r) {
        validateDates(r);
        Trip t = findOwnedTrip(owner, id);
        boolean outOfRange = activities.findAllByTripIdOrderByActivityDateAscStartTimeAscIdAsc(id).stream()
            .anyMatch(a -> a.getActivityDate().isBefore(r.startDate()) || a.getActivityDate().isAfter(r.endDate()));
        if (outOfRange) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Có hoạt động ngoài khoảng ngày mới. Hãy sửa hoặc xóa chúng trước.");
        }
        t.update(r);
        budgetInitializer.syncTotalBudgetInCurrentTx(t.getId(), t.getBudgetVnd());
        return buildDetail(t);
    }

    @Transactional
    public void delete(Long owner, Long id) {
        Trip t = findOwnedTrip(owner, id);
        stays.deleteAllByTrip_Id(id);
        stays.flush();
        expenses.deleteAllByTripId(id);
        activities.deleteAllByTripId(id);
        checklist.deleteAllByTripId(id);
        members.deleteAllByTripId(id);
        trips.delete(t);
    }

    // --- Members ---
    @Transactional
    public TripDetailDto addMember(Long owner, Long tripId, MemberRequest req) {
        Trip t = findOwnedTrip(owner, tripId);
        if (members.countByTripId(tripId) >= 50) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tối đa 50 thành viên cho mỗi chuyến đi.");
        }
        members.save(new TripMember(tripId, req.name()));
        return buildDetail(t);
    }

    @Transactional
    public TripDetailDto updateMember(Long owner, Long tripId, Long memberId, MemberRequest req) {
        Trip t = findOwnedTrip(owner, tripId);
        TripMember m = members.findByIdAndTripId(memberId, tripId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy thành viên."));
        m.rename(req.name());
        return buildDetail(t);
    }

    @Transactional
    public TripDetailDto deleteMember(Long owner, Long tripId, Long memberId) {
        Trip t = findOwnedTrip(owner, tripId);
        List<TripMember> list = ensureMembers(tripId, owner);
        if (list.size() <= 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cần ít nhất một thành viên trong chuyến đi.");
        }
        TripMember m = members.findByIdAndTripId(memberId, tripId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy thành viên."));
        boolean linkedExpense = expenses.findAllByTripIdOrderByIdAsc(tripId).stream()
            .anyMatch(e -> Objects.equals(e.getPayerMemberId(), memberId) || e.getParticipantMemberIds().contains(memberId));
        if (linkedExpense) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Thành viên có khoản chi liên quan. Hãy sửa hoặc xóa khoản chi trước.");
        }
        var tripFinanceExpenses = financeExpenses.findByTripIdOrderByExpenseDateDescIdDesc(tripId);
        boolean linkedFinancePayer = tripFinanceExpenses.stream()
            .anyMatch(fe -> Objects.equals(fe.getPaidByMemberId(), memberId));
        if (linkedFinancePayer) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Không thể xóa thành viên đã thanh toán khoản chi trong sổ tài chính. Vui lòng giữ nguyên để bảo toàn lịch sử.");
        }
        List<Long> feIds = tripFinanceExpenses.stream().map(fe -> fe.getId()).toList();
        boolean linkedFinanceSplit = !feIds.isEmpty() && financeSplits.findByExpenseIdInOrderByExpenseIdAscMemberIdAsc(feIds).stream()
            .anyMatch(sp -> Objects.equals(sp.getMemberId(), memberId));
        if (linkedFinanceSplit) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Không thể xóa thành viên đang tham gia chia chi phí. Vui lòng tất toán hoặc giữ nguyên lịch sử.");
        }
        boolean linkedSettlement = financeSettlements.findByTripIdOrderByCreatedAtDescIdDesc(tripId).stream()
            .anyMatch(s -> Objects.equals(s.getFromMemberId(), memberId) || Objects.equals(s.getToMemberId(), memberId));
        if (linkedSettlement) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Không thể xóa thành viên đã có giao dịch đối soát công nợ.");
        }
        members.delete(m);
        return buildDetail(t);
    }

    // --- Activities ---
    private void validateActivityDate(Trip t, LocalDate date) {
        if (date.isBefore(t.getStartDate()) || date.isAfter(t.getEndDate())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ngày hoạt động phải nằm trong thời gian chuyến đi.");
        }
    }

    @Transactional
    public TripDetailDto addActivity(Long owner, Long tripId, ActivityRequest req) {
        Trip t = findOwnedTrip(owner, tripId);
        validateActivityDate(t, req.date());
        if (activities.countByTripId(tripId) >= 500) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đã đạt giới hạn 500 hoạt động.");
        }
        activities.save(new TripActivity(tripId, req));
        return buildDetail(t);
    }

    @Transactional
    public TripDetailDto addActivitiesBatch(Long owner, Long tripId, List<ActivityRequest> batch) {
        Trip t = findOwnedTrip(owner, tripId);
        if (batch == null || batch.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Danh sách hoạt động trống.");
        }
        if (activities.countByTripId(tripId) + batch.size() > 500) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vượt quá giới hạn 500 hoạt động.");
        }
        for (ActivityRequest req : batch) {
            validateActivityDate(t, req.date());
            activities.save(new TripActivity(tripId, req));
        }
        return buildDetail(t);
    }

    @Transactional
    public TripDetailDto updateActivity(Long owner, Long tripId, Long activityId, ActivityRequest req) {
        Trip t = findOwnedTrip(owner, tripId);
        validateActivityDate(t, req.date());
        TripActivity a = activities.findByIdAndTripId(activityId, tripId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy hoạt động."));
        a.update(req);
        return buildDetail(t);
    }

    @Transactional
    public TripDetailDto deleteActivity(Long owner, Long tripId, Long activityId) {
        Trip t = findOwnedTrip(owner, tripId);
        TripActivity a = activities.findByIdAndTripId(activityId, tripId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy hoạt động."));
        activities.delete(a);
        return buildDetail(t);
    }

    // --- Expenses & Settlements ---
    private List<Long> validateExpenseMembers(Long ownerId, Long tripId, Long payerId, List<Long> participantIds) {
        Set<Long> validIds = new HashSet<>();
        for (TripMember m : ensureMembers(tripId, ownerId)) validIds.add(m.getId());
        if (!validIds.contains(payerId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Người trả không thuộc chuyến đi này.");
        }
        LinkedHashSet<Long> uniqueParticipants = new LinkedHashSet<>(participantIds);
        if (uniqueParticipants.isEmpty() || uniqueParticipants.size() != participantIds.size() || !validIds.containsAll(uniqueParticipants)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Danh sách người chia chi phí không hợp lệ.");
        }
        return List.copyOf(uniqueParticipants);
    }

    @Transactional
    public TripDetailDto addExpense(Long owner, Long tripId, ExpenseRequest req) {
        Trip t = findOwnedTrip(owner, tripId);
        if (expenses.countByTripId(tripId) >= 500) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đã đạt giới hạn 500 khoản chi.");
        }
        List<Long> people = validateExpenseMembers(owner, tripId, req.payerMemberId(), req.participantMemberIds());
        expenses.save(new TripExpense(tripId, req.title(), req.amountVnd(), req.payerMemberId(), people));
        return buildDetail(t);
    }

    @Transactional
    public TripDetailDto updateExpense(Long owner, Long tripId, Long expenseId, ExpenseRequest req) {
        Trip t = findOwnedTrip(owner, tripId);
        TripExpense e = expenses.findByIdAndTripId(expenseId, tripId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy khoản chi."));
        List<Long> people = validateExpenseMembers(owner, tripId, req.payerMemberId(), req.participantMemberIds());
        e.update(req.title(), req.amountVnd(), req.payerMemberId(), people);
        return buildDetail(t);
    }

    @Transactional
    public TripDetailDto deleteExpense(Long owner, Long tripId, Long expenseId) {
        Trip t = findOwnedTrip(owner, tripId);
        TripExpense e = expenses.findByIdAndTripId(expenseId, tripId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy khoản chi."));
        expenses.delete(e);
        return buildDetail(t);
    }

    @Transactional(readOnly = true)
    public SettlementSummaryDto getSettlements(Long owner, Long tripId) {
        Trip t = findOwnedTrip(owner, tripId);
        List<MemberDto> memberDtos = members.findAllByTripIdOrderByIdAsc(tripId).stream().map(MemberDto::from).toList();
        return SettlementCalculator.calculate(t.getBudgetVnd(), memberDtos, expenses.findAllByTripIdOrderByIdAsc(tripId));
    }

    // --- Checklist ---
    @Transactional
    public TripDetailDto addChecklistItem(Long owner, Long tripId, ChecklistCreateRequest req) {
        Trip t = findOwnedTrip(owner, tripId);
        if (checklist.countByTripId(tripId) >= 200) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đã đạt giới hạn 200 mục checklist.");
        }
        checklist.save(new ChecklistItem(tripId, req.title(), false));
        return buildDetail(t);
    }

    @Transactional
    public TripDetailDto updateChecklistItem(Long owner, Long tripId, Long itemId, ChecklistUpdateRequest req) {
        Trip t = findOwnedTrip(owner, tripId);
        ChecklistItem item = checklist.findByIdAndTripId(itemId, tripId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy mục checklist."));
        item.update(req.title(), req.done());
        return buildDetail(t);
    }

    @Transactional
    public TripDetailDto deleteChecklistItem(Long owner, Long tripId, Long itemId) {
        Trip t = findOwnedTrip(owner, tripId);
        ChecklistItem item = checklist.findByIdAndTripId(itemId, tripId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy mục checklist."));
        checklist.delete(item);
        return buildDetail(t);
    }

    // --- Export / Import JSON (compatible with v1/v2 & React TripMate) ---
    @Transactional
    public Map<String, Object> exportTrip(Long owner, Long tripId) {
        TripDetailDto d = getDetail(owner, tripId);
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("id", String.valueOf(d.id()));
        out.put("name", d.title());
        out.put("title", d.title());
        out.put("destination", d.destination());
        out.put("start", d.startDate().toString());
        out.put("startDate", d.startDate().toString());
        out.put("end", d.endDate().toString());
        out.put("endDate", d.endDate().toString());
        out.put("budget", d.budgetVnd());
        out.put("budgetVnd", d.budgetVnd());
        out.put("members", d.members().stream().map(m -> Map.of("id", String.valueOf(m.id()), "name", m.name())).toList());
        out.put("activities", d.activities().stream().map(a -> Map.of(
            "id", String.valueOf(a.id()),
            "date", a.date().toString(),
            "time", a.time(),
            "title", a.title(),
            "place", a.place(),
            "note", a.note()
        )).toList());
        out.put("expenses", d.expenses().stream().map(e -> Map.of(
            "id", String.valueOf(e.id()),
            "title", e.title(),
            "amount", e.amountVnd(),
            "amountVnd", e.amountVnd(),
            "payer", String.valueOf(e.payerMemberId()),
            "people", e.participantMemberIds().stream().map(String::valueOf).toList()
        )).toList());
        out.put("checklist", d.checklist().stream().map(c -> Map.of(
            "id", String.valueOf(c.id()),
            "title", c.title(),
            "done", c.done()
        )).toList());
        out.put("stays", stays.findAllByTrip_IdOrderByCheckInAscIdAsc(tripId).stream().map(Stay::dto).toList());
        return out;
    }

    @Transactional
    public TripDetailDto importTrip(Long owner, TripPortablePayload p) {
        if (p == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "File chuyến đi rỗng.");
        String title = p.resolvedTitle();
        String dest = p.destination();
        LocalDate start = p.resolvedStart();
        LocalDate end = p.resolvedEnd();
        Long budget = p.resolvedBudget();

        if (title == null || title.isBlank() || title.length() > 120 || dest == null || dest.isBlank() || dest.length() > 120 || budget == null || budget < 0 || budget > MAX_MONEY) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thông tin chuyến đi trong file không hợp lệ.");
        }
        TripRequest req = new TripRequest(title.strip(), dest.strip(), start, end, budget);
        validateDates(req);

        List<TripPortablePayload.PortableMember> rawMembers = p.members() == null ? List.of() : p.members();
        if (rawMembers.size() > 50) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số lượng thành viên vượt giới hạn 50.");

        Trip saved = trips.save(new Trip(owner, req));
        budgetInitializer.initializeInCurrentTx(saved.getId(), saved.getBudgetVnd(), 0L);
        Map<String, Long> memberIdMap = new HashMap<>();
        String ownerDisplayName = resolveOwnerMemberName(owner);
        if (rawMembers.isEmpty()) {
            TripMember def = members.save(new TripMember(saved.getId(), ownerDisplayName, owner));
            memberIdMap.put("default", def.getId());
        } else {
            Set<String> seenKeys = new HashSet<>();
            boolean ownerLinked = false;
            for (TripPortablePayload.PortableMember pm : rawMembers) {
                if (pm == null || pm.name() == null || pm.name().isBlank() || pm.name().length() > 60) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thành viên trong file không hợp lệ.");
                }
                String key = pm.id() == null ? UUID.randomUUID().toString() : String.valueOf(pm.id());
                if (!seenKeys.add(key)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Trùng mã thành viên trong file.");
                String trimmedName = pm.name().strip();
                Long linkedUid = null;
                if (!ownerLinked && ("Bạn".equalsIgnoreCase(trimmedName) || ownerDisplayName.equalsIgnoreCase(trimmedName))) {
                    linkedUid = owner;
                    ownerLinked = true;
                }
                TripMember created = members.save(new TripMember(saved.getId(), trimmedName, linkedUid));
                memberIdMap.put(key, created.getId());
            }
        }

        List<TripPortablePayload.PortableActivity> rawActivities = p.activities() == null ? List.of() : p.activities();
        if (rawActivities.size() > 500) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số hoạt động vượt giới hạn 500.");
        for (TripPortablePayload.PortableActivity pa : rawActivities) {
            if (pa == null || pa.date() == null || pa.date().isBefore(start) || pa.date().isAfter(end)
                || pa.time() == null || !TIME_PATTERN.matcher(pa.time()).matches()
                || pa.title() == null || pa.title().isBlank() || pa.title().length() > 120) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Hoạt động trong file không hợp lệ.");
            }
            String place = pa.place() == null ? "" : pa.place();
            String note = pa.note() == null ? "" : pa.note();
            if (place.length() > 150 || note.length() > 500) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Địa điểm hoặc ghi chú vượt độ dài cho phép.");
            }
            activities.save(new TripActivity(saved.getId(), pa.date(), pa.time(), pa.title(), place, note));
        }

        List<TripPortablePayload.PortableExpense> rawExpenses = p.expenses() == null ? List.of() : p.expenses();
        if (rawExpenses.size() > 500) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số khoản chi vượt giới hạn 500.");
        for (TripPortablePayload.PortableExpense pe : rawExpenses) {
            if (pe == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Khoản chi không hợp lệ.");
            Long amount = pe.amountVnd() != null ? pe.amountVnd() : pe.amount();
            Object payerRaw = pe.payerMemberId() != null ? pe.payerMemberId() : pe.payer();
            List<Object> peopleRaw = pe.participantMemberIds() != null ? pe.participantMemberIds() : pe.people();
            if (pe.title() == null || pe.title().isBlank() || pe.title().length() > 120
                || amount == null || amount <= 0 || amount > MAX_MONEY
                || payerRaw == null || peopleRaw == null || peopleRaw.isEmpty()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Khoản chi trong file không hợp lệ.");
            }
            Long mappedPayer = memberIdMap.get(String.valueOf(payerRaw));
            if (mappedPayer == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Người trả trong khoản chi không khớp thành viên.");
            LinkedHashSet<Long> mappedPeople = new LinkedHashSet<>();
            for (Object pid : peopleRaw) {
                Long mapped = pid == null ? null : memberIdMap.get(String.valueOf(pid));
                if (mapped == null || !mappedPeople.add(mapped)) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Danh sách người chia trong file không hợp lệ.");
                }
            }
            expenses.save(new TripExpense(saved.getId(), pe.title(), amount, mappedPayer, List.copyOf(mappedPeople)));
        }

        List<TripPortablePayload.PortableChecklist> rawChecklist = p.checklist() == null ? List.of() : p.checklist();
        if (rawChecklist.size() > 200) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Checklist vượt giới hạn 200 mục.");
        for (TripPortablePayload.PortableChecklist pc : rawChecklist) {
            if (pc == null || pc.title() == null || pc.title().isBlank() || pc.title().length() > 120) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mục checklist trong file không hợp lệ.");
            }
            checklist.save(new ChecklistItem(saved.getId(), pc.title(), Boolean.TRUE.equals(pc.done())));
        }

        List<TripPortablePayload.PortableStay> rawStays = p.stays() == null ? List.of() : p.stays();
        if (rawStays.size() > 100) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số chỗ ở vượt giới hạn 100.");
        for (TripPortablePayload.PortableStay ps : rawStays) {
            if (ps == null || ps.name() == null || ps.name().isBlank() || ps.name().length() > 160
                || ps.address() == null || ps.address().isBlank() || ps.address().length() > 200
                || ps.checkIn() == null || ps.checkOut() == null || !ps.checkOut().isAfter(ps.checkIn())
                || ps.costVnd() == null || ps.costVnd() < 0 || ps.costVnd() > 100_000_000_000L) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thông tin chỗ ở trong file không hợp lệ.");
            }
            String provider = ps.provider() != null && ps.provider().matches("BOOKING|AGODA|TRAVELOKA|OTHER") ? ps.provider() : "OTHER";
            String status = ps.status() != null && ps.status().matches("PLANNED|USER_BOOKED") ? ps.status() : "PLANNED";
            stays.save(new Stay(saved, new StayRequest(ps.name(), ps.address(), ps.checkIn(), ps.checkOut(), provider, status, ps.costVnd())));
        }

        return buildDetail(saved);
    }
}
