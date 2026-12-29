package vn.tripmate.finance.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import vn.tripmate.utilities.service.DomainNotificationEvent;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.tripmate.ai.entity.AiItinerary;
import vn.tripmate.ai.repository.AiItineraryRepository;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.finance.dto.Phase06bFinanceDtos;
import vn.tripmate.finance.dto.Phase06bFinanceDtos.*;
import vn.tripmate.finance.entity.*;
import vn.tripmate.finance.repository.*;
import vn.tripmate.itinerary.ActivityRepository;
import vn.tripmate.itinerary.TripActivity;
import vn.tripmate.member.MemberRepository;
import vn.tripmate.member.TripMember;
import vn.tripmate.stay.Stay;
import vn.tripmate.stay.StayRepository;
import vn.tripmate.trip.Trip;
import vn.tripmate.trip.service.TripAuthorizationService;
import vn.tripmate.trip.service.TripAuthorizationService.AuthorizedTrip;

import java.time.Instant;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class TripFinanceService {
    private static final String SUPPORTED_CURRENCY = "VND";

    private final TripAuthorizationService auth;
    private final TripBudgetRepository budgetRepo;
    private final BudgetAllocationRepository allocRepo;
    private final FinanceExpenseRepository expenseRepo;
    private final FinanceExpenseSplitRepository splitRepo;
    private final FinanceSettlementRepository settlementRepo;
    private final FinanceAuditLogRepository auditRepo;
    private final MemberRepository memberRepo;
    private final ActivityRepository activityRepo;
    private final StayRepository stayRepo;
    private final AiItineraryRepository aiItineraryRepo;
    private final ExpenseSplitEngine splitEngine;
    private final DebtSimplificationEngine debtEngine;
    private final TripBudgetInitializer budgetInitializer;

    @Autowired(required = false)
    private ApplicationEventPublisher eventPublisher;

    private void emitNotif(DomainNotificationEvent ev) {
        if (eventPublisher != null) eventPublisher.publishEvent(ev);
    }

    public TripFinanceService(
        TripAuthorizationService auth,
        TripBudgetRepository budgetRepo,
        BudgetAllocationRepository allocRepo,
        FinanceExpenseRepository expenseRepo,
        FinanceExpenseSplitRepository splitRepo,
        FinanceSettlementRepository settlementRepo,
        FinanceAuditLogRepository auditRepo,
        MemberRepository memberRepo,
        ActivityRepository activityRepo,
        StayRepository stayRepo,
        AiItineraryRepository aiItineraryRepo,
        ExpenseSplitEngine splitEngine,
        DebtSimplificationEngine debtEngine,
        TripBudgetInitializer budgetInitializer
    ) {
        this.auth = auth;
        this.budgetRepo = budgetRepo;
        this.allocRepo = allocRepo;
        this.expenseRepo = expenseRepo;
        this.splitRepo = splitRepo;
        this.settlementRepo = settlementRepo;
        this.auditRepo = auditRepo;
        this.memberRepo = memberRepo;
        this.activityRepo = activityRepo;
        this.stayRepo = stayRepo;
        this.aiItineraryRepo = aiItineraryRepo;
        this.splitEngine = splitEngine;
        this.debtEngine = debtEngine;
        this.budgetInitializer = budgetInitializer;
    }

    // ==================== T063: BUDGET MANAGEMENT ====================

    @Transactional
    public TripBudgetDto getBudget(Long userId, Long tripId) {
        AuthorizedTrip at = auth.requireView(userId, tripId);
        TripBudget b = getOrCreateBudget(at.trip());
        return toBudgetDto(b);
    }

    @Transactional
    public TripBudgetDto updateBudget(Long userId, Long tripId, TripBudgetUpdateRequest req) {
        AuthorizedTrip at = auth.requireEdit(userId, tripId);
        validateCurrency(req.currency());
        long reserve = req.reserveBudgetVnd() != null ? req.reserveBudgetVnd() : 0L;
        if (reserve > req.totalBudgetVnd()) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "RESERVE_EXCEEDS_TOTAL", "Khoản dự phòng không được lớn hơn tổng ngân sách.");
        }
        TripBudget b = getOrCreateBudget(at.trip());
        b.update(req.totalBudgetVnd(), reserve);
        b = budgetRepo.save(b);
        auditRepo.save(new FinanceAuditLog(tripId, userId, "BUDGET_UPDATED", "TRIP_BUDGET", String.valueOf(b.getId()),
            "Tổng ngân sách: " + b.getTotalBudgetVnd() + " VND, Dự phòng: " + b.getReserveBudgetVnd() + " VND"));
        return toBudgetDto(b);
    }

    @Transactional
    public List<BudgetAllocationDto> getAllocations(Long userId, Long tripId) {
        return getBudgetSummary(userId, tripId).categories();
    }

    @Transactional
    public List<BudgetAllocationDto> updateAllocations(Long userId, Long tripId, BudgetAllocationsUpdateRequest req) {
        AuthorizedTrip at = auth.requireEdit(userId, tripId);
        TripBudget b = getOrCreateBudget(at.trip());

        Map<String, BudgetAllocationItemRequest> dedup = new LinkedHashMap<>();
        long sumAlloc = 0L;
        for (BudgetAllocationItemRequest item : req.allocations()) {
            String cat = normalizeCategory(item.category());
            if (dedup.putIfAbsent(cat, item) != null) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "DUPLICATE_CATEGORY", "Danh mục phân bổ bị trùng: " + cat);
            }
            sumAlloc += item.allocatedAmountVnd();
        }
        long allocatable = Math.max(0L, b.getTotalBudgetVnd() - b.getReserveBudgetVnd());
        if (b.getTotalBudgetVnd() > 0 && sumAlloc > allocatable) {
            throw new BusinessException(
                HttpStatus.BAD_REQUEST,
                "ALLOCATION_EXCEEDS_BUDGET",
                "Tổng phân bổ (" + sumAlloc + " VND) vượt quá ngân sách khả dụng sau dự phòng (" + allocatable + " VND)."
            );
        }

        allocRepo.deleteByTripBudgetId(b.getId());
        allocRepo.flush();
        for (Map.Entry<String, BudgetAllocationItemRequest> e : dedup.entrySet()) {
            BudgetAllocationItemRequest item = e.getValue();
            allocRepo.save(new BudgetAllocation(b.getId(), e.getKey(), item.allocatedAmountVnd(), sanitizeText(item.notes(), 300)));
        }
        auditRepo.save(new FinanceAuditLog(tripId, userId, "ALLOCATIONS_UPDATED", "TRIP_BUDGET", String.valueOf(b.getId()),
            "Phân bổ " + dedup.size() + " danh mục, tổng " + sumAlloc + " VND"));
        return getBudgetSummary(userId, tripId).categories();
    }

    @Transactional
    public BudgetSummaryDto getBudgetSummary(Long userId, Long tripId) {
        AuthorizedTrip at = auth.requireView(userId, tripId);
        Trip trip = at.trip();
        TripBudget b = getOrCreateBudget(trip);

        List<BudgetAllocation> allocs = allocRepo.findByTripBudgetIdOrderByCategoryAsc(b.getId());
        Map<String, BudgetAllocation> allocMap = allocs.stream()
            .collect(Collectors.toMap(BudgetAllocation::getCategory, a -> a, (x, y) -> x, LinkedHashMap::new));

        List<FinanceExpense> activeExpenses = expenseRepo.findByTripIdAndStatusOrderByExpenseDateDescIdDesc(tripId, "ACTIVE");
        Map<String, Long> spentByCat = new HashMap<>();
        Map<LocalDate, long[]> dailyMap = new TreeMap<>();
        long actualTotal = 0L;
        for (FinanceExpense e : activeExpenses) {
            actualTotal += e.getAmountVnd();
            spentByCat.merge(e.getCategory(), e.getAmountVnd(), Long::sum);
            dailyMap.computeIfAbsent(e.getExpenseDate(), d -> new long[]{0L, 0L});
            dailyMap.get(e.getExpenseDate())[0] += e.getAmountVnd();
            dailyMap.get(e.getExpenseDate())[1] += 1L;
        }

        long estimatedActivities = activityRepo.findAllByTripIdOrderByActivityDateAscStartTimeAscIdAsc(tripId).stream()
            .mapToLong(TripActivity::getEstimatedCostVnd).sum();
        long estimatedStays = stayRepo.findAllByTrip_IdOrderByCheckInAscIdAsc(tripId).stream()
            .mapToLong(Stay::getCostVnd).sum();
        long estimatedTripCost = estimatedActivities + estimatedStays;

        long totalAllocated = 0L;
        List<BudgetAllocationDto> categories = new ArrayList<>();
        List<String> overCats = new ArrayList<>();
        for (String cat : Phase06bFinanceDtos.VALID_CATEGORIES) {
            BudgetAllocation a = allocMap.get(cat);
            long allocated = a != null ? a.getAllocatedAmountVnd() : 0L;
            totalAllocated += allocated;
            long spent = spentByCat.getOrDefault(cat, 0L);
            long rem = allocated - spent;
            boolean isOver = allocated > 0 && spent > allocated;
            long overAmt = isOver ? (spent - allocated) : 0L;
            if (isOver) overCats.add(cat);
            categories.add(new BudgetAllocationDto(cat, allocated, spent, rem, isOver, overAmt, a != null ? a.getNotes() : null));
        }

        long totalBudget = b.getTotalBudgetVnd();
        long unallocated = Math.max(0L, totalBudget - b.getReserveBudgetVnd() - totalAllocated);
        boolean allocExceeds = totalBudget > 0 && (totalAllocated + b.getReserveBudgetVnd() > totalBudget);
        long remaining = totalBudget - actualTotal;
        boolean overbudget = totalBudget > 0 && actualTotal > totalBudget;
        long overAmt = overbudget ? (actualTotal - totalBudget) : 0L;
        double usagePct = totalBudget > 0 ? Math.round((actualTotal * 10000.0) / totalBudget) / 100.0 : 0.0;

        List<String> warnings = new ArrayList<>();
        if (totalBudget == 0L && actualTotal > 0L) {
            warnings.add("Chưa thiết lập ngân sách (0 VND) nhưng đã phát sinh chi tiêu thực tế " + actualTotal + " VND.");
        } else if (overbudget) {
            warnings.add("Chi tiêu thực tế đã vượt tổng ngân sách " + overAmt + " VND (" + usagePct + "%).");
        } else if (totalBudget > 0L && actualTotal == totalBudget) {
            warnings.add("Đã sử dụng hết 100% ngân sách chuyến đi.");
        } else if (totalBudget > 0L && usagePct >= 80.0) {
            warnings.add("Bạn đã sử dụng " + usagePct + "% ngân sách (sắp chạm hạn mức).");
        }
        if (allocExceeds) {
            warnings.add("Tổng ngân sách phân bổ + dự phòng đang vượt tổng ngân sách chuyến đi.");
        }
        if (!overCats.isEmpty()) {
            warnings.add("Các danh mục vượt ngân sách phân bổ: " + String.join(", ", overCats) + ".");
        }

        List<DailySpendDto> dailySpend = dailyMap.entrySet().stream()
            .map(e -> new DailySpendDto(e.getKey(), e.getValue()[0], (int) e.getValue()[1]))
            .toList();

        return new BudgetSummaryDto(
            tripId, b.getCurrency(), totalBudget, b.getAiBaselineBudgetVnd(), b.getReserveBudgetVnd(),
            totalAllocated, unallocated, allocExceeds, estimatedTripCost, actualTotal,
            remaining, usagePct, overbudget, overAmt, categories, overCats, dailySpend, warnings
        );
    }

    // ==================== T064 & T065: EXPENSES & SPLITTING ====================

    @Transactional(readOnly = true)
    public SplitPreviewResponse previewSplit(Long userId, Long tripId, SplitPreviewRequest req) {
        auth.requireView(userId, tripId);
        validateCurrency(req.currency());
        Map<Long, TripMember> memberMap = loadTripMembersMap(tripId);
        List<ExpenseSplitEngine.ComputedSplit> computed = splitEngine.compute(
            req.amountVnd(), req.splitMethod(), req.participants(), memberMap.keySet()
        );
        List<ExpenseSplitDto> splits = computed.stream()
            .map(c -> new ExpenseSplitDto(
                c.memberId(),
                memberMap.get(c.memberId()).getName(),
                c.owedAmountVnd(),
                c.percentageBps() != null ? c.percentageBps() / 100.0 : null,
                c.shares()
            )).toList();
        long sum = splits.stream().mapToLong(ExpenseSplitDto::owedAmountVnd).sum();
        return new SplitPreviewResponse(req.amountVnd(), SUPPORTED_CURRENCY, req.splitMethod().trim().toUpperCase(Locale.ROOT), sum, splits);
    }

    @Transactional
    public FinanceExpenseDto createExpense(Long userId, Long tripId, ExpenseUpsertRequest req) {
        auth.requireEdit(userId, tripId);
        validateCurrency(req.currency());
        validateReceiptUrl(req.receiptUrl());

        String idem = sanitizeText(req.idempotencyKey(), 80);
        if (idem != null) {
            Optional<FinanceExpense> existing = expenseRepo.findByTripIdAndIdempotencyKey(tripId, idem);
            if (existing.isPresent()) {
                return toExpenseDto(existing.get(), loadTripMembersMap(tripId), null);
            }
        }

        // Prevent accommodation double-counting
        if (req.relatedAccommodationId() != null) {
            stayRepo.findByIdAndTrip_Id(req.relatedAccommodationId(), tripId)
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "ACCOMMODATION_NOT_FOUND", "Không tìm thấy chỗ ở thuộc chuyến đi này."));
            if (expenseRepo.existsByTripIdAndRelatedAccommodationIdAndStatus(tripId, req.relatedAccommodationId(), "ACTIVE")) {
                throw new BusinessException(HttpStatus.CONFLICT, "ACCOMMODATION_EXPENSE_EXISTS",
                    "Chỗ ở này đã có khoản chi thực tế đang hoạt động. Vui lòng sửa khoản chi hiện có thay vì tạo trùng.");
            }
        }

        if (req.relatedActivityId() != null) {
            activityRepo.findByIdAndTripId(req.relatedActivityId(), tripId)
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "ACTIVITY_NOT_FOUND", "Không tìm thấy hoạt động thuộc chuyến đi này."));
        }

        Map<Long, TripMember> memberMap = loadTripMembersMap(tripId);
        if (!memberMap.containsKey(req.paidByMemberId())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "PAYER_NOT_IN_TRIP", "Người thanh toán không thuộc chuyến đi này.");
        }

        String category = normalizeCategory(req.category());
        String splitMethod = req.splitMethod().trim().toUpperCase(Locale.ROOT);
        List<ExpenseSplitEngine.ComputedSplit> computed = splitEngine.compute(
            req.amountVnd(), splitMethod, req.participants(), memberMap.keySet()
        );

        LocalDate date = req.expenseDate() != null ? req.expenseDate() : LocalDate.now();
        FinanceExpense exp = expenseRepo.save(new FinanceExpense(
            tripId,
            req.title().trim(),
            sanitizeText(req.description(), 2000),
            category,
            req.amountVnd(),
            SUPPORTED_CURRENCY,
            req.paidByMemberId(),
            date,
            splitMethod,
            req.relatedActivityId(),
            req.relatedAccommodationId(),
            sanitizeText(req.receiptUrl(), 500),
            idem,
            userId
        ));

        for (ExpenseSplitEngine.ComputedSplit c : computed) {
            splitRepo.save(new FinanceExpenseSplit(exp.getId(), c.memberId(), c.owedAmountVnd(), c.percentageBps(), c.shares()));
        }

        auditRepo.save(new FinanceAuditLog(tripId, userId, "EXPENSE_CREATED", "FINANCE_EXPENSE", String.valueOf(exp.getId()),
            exp.getTitle() + " (" + exp.getAmountVnd() + " VND, " + splitMethod + ")"));

        Map<Long, TripMember> memberMapForNotif = loadTripMembersMap(tripId);
        TripMember payer = memberMapForNotif.get(exp.getPaidByMemberId());
        String payerName = payer != null ? payer.getName() : "Thành viên";
        for (ExpenseSplitEngine.ComputedSplit c : computed) {
            TripMember targetMember = memberMapForNotif.get(c.memberId());
            if (targetMember != null && targetMember.getUserId() != null && !targetMember.getUserId().equals(userId) && c.owedAmountVnd() > 0) {
                emitNotif(new DomainNotificationEvent(
                    targetMember.getUserId(), userId, "EXPENSE_CREATED", "FINANCE", "NORMAL",
                    "Khoản chi mới: " + exp.getTitle(),
                    payerName + " đã thêm khoản chi " + exp.getTitle() + " (" + String.format("%,d", exp.getAmountVnd()) + " ₫). Phần của bạn là " + String.format("%,d", c.owedAmountVnd()) + " ₫.",
                    "TRIP", String.valueOf(tripId), "/app/split?tripId=" + tripId,
                    "EXP_NEW:" + exp.getId() + ":U:" + targetMember.getUserId(), null
                ));
            }
        }

        return toExpenseDto(exp, memberMap, null);
    }

    @Transactional(readOnly = true)
    public ExpensePageDto listExpenses(
        Long userId, Long tripId, String q, String category, Long payerMemberId,
        Long participantMemberId, LocalDate fromDate, LocalDate toDate,
        boolean includeCancelled, String sort, int page, int size
    ) {
        auth.requireView(userId, tripId);
        Map<Long, TripMember> memberMap = loadTripMembersMap(tripId);
        List<FinanceExpense> all = includeCancelled
            ? expenseRepo.findByTripIdOrderByExpenseDateDescIdDesc(tripId)
            : expenseRepo.findByTripIdAndStatusOrderByExpenseDateDescIdDesc(tripId, "ACTIVE");

        List<Long> expIds = all.stream().map(FinanceExpense::getId).toList();
        Map<Long, List<FinanceExpenseSplit>> splitsByExp = expIds.isEmpty()
            ? Map.of()
            : splitRepo.findByExpenseIdInOrderByExpenseIdAscMemberIdAsc(expIds).stream()
                .collect(Collectors.groupingBy(FinanceExpenseSplit::getExpenseId));

        String qNorm = (q != null && !q.isBlank()) ? q.trim().toLowerCase(Locale.ROOT) : null;
        String catNorm = (category != null && !category.isBlank()) ? category.trim().toUpperCase(Locale.ROOT) : null;

        List<FinanceExpense> filtered = all.stream().filter(e -> {
            if (qNorm != null) {
                String hay = (e.getTitle() + " " + Objects.toString(e.getDescription(), "")).toLowerCase(Locale.ROOT);
                if (!hay.contains(qNorm)) return false;
            }
            if (catNorm != null && !catNorm.equals(e.getCategory())) return false;
            if (payerMemberId != null && !payerMemberId.equals(e.getPaidByMemberId())) return false;
            if (participantMemberId != null) {
                List<FinanceExpenseSplit> sps = splitsByExp.getOrDefault(e.getId(), List.of());
                boolean involved = e.getPaidByMemberId().equals(participantMemberId)
                    || sps.stream().anyMatch(s -> s.getMemberId().equals(participantMemberId));
                if (!involved) return false;
            }
            if (fromDate != null && e.getExpenseDate().isBefore(fromDate)) return false;
            if (toDate != null && e.getExpenseDate().isAfter(toDate)) return false;
            return true;
        }).collect(Collectors.toCollection(ArrayList::new));

        if ("amount_desc".equalsIgnoreCase(sort)) {
            filtered.sort(Comparator.comparingLong(FinanceExpense::getAmountVnd).reversed());
        } else if ("amount_asc".equalsIgnoreCase(sort)) {
            filtered.sort(Comparator.comparingLong(FinanceExpense::getAmountVnd));
        } else if ("date_asc".equalsIgnoreCase(sort)) {
            filtered.sort(Comparator.comparing(FinanceExpense::getExpenseDate).thenComparing(FinanceExpense::getId));
        }

        long filteredTotal = filtered.stream()
            .filter(e -> "ACTIVE".equals(e.getStatus()))
            .mapToLong(FinanceExpense::getAmountVnd).sum();

        int safeSize = Math.max(1, Math.min(size, 50));
        int safePage = Math.max(0, page);
        int totalItems = filtered.size();
        int totalPages = (int) Math.ceil((double) totalItems / safeSize);
        int fromIdx = Math.min(safePage * safeSize, totalItems);
        int toIdx = Math.min(fromIdx + safeSize, totalItems);

        List<FinanceExpenseDto> items = filtered.subList(fromIdx, toIdx).stream()
            .map(e -> toExpenseDto(e, splitsByExp.getOrDefault(e.getId(), List.of()), memberMap, null))
            .toList();

        return new ExpensePageDto(items, safePage, safeSize, totalItems, totalPages, filteredTotal);
    }

    @Transactional(readOnly = true)
    public FinanceExpenseDto getExpense(Long userId, Long tripId, Long expenseId) {
        auth.requireView(userId, tripId);
        FinanceExpense exp = expenseRepo.findByIdAndTripId(expenseId, tripId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "EXPENSE_NOT_FOUND", "Không tìm thấy khoản chi."));
        return toExpenseDto(exp, loadTripMembersMap(tripId), null);
    }

    @Transactional
    public FinanceExpenseDto updateExpense(Long userId, Long tripId, Long expenseId, ExpenseUpsertRequest req) {
        AuthorizedTrip at = auth.requireEdit(userId, tripId);
        validateCurrency(req.currency());
        validateReceiptUrl(req.receiptUrl());

        FinanceExpense exp = expenseRepo.findByIdAndTripId(expenseId, tripId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "EXPENSE_NOT_FOUND", "Không tìm thấy khoản chi."));
        if (!"ACTIVE".equals(exp.getStatus())) {
            throw new BusinessException(HttpStatus.CONFLICT, "EXPENSE_CANCELLED", "Không thể chỉnh sửa khoản chi đã bị hủy.");
        }

        Map<Long, TripMember> memberMap = loadTripMembersMap(tripId);
        if (!canModifyExpense(userId, at.role(), exp, memberMap)) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "EXPENSE_EDIT_FORBIDDEN",
                "Chỉ chủ chuyến đi, người tạo khoản chi hoặc người đã thanh toán mới được chỉnh sửa khoản chi này.");
        }
        if (!memberMap.containsKey(req.paidByMemberId())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "PAYER_NOT_IN_TRIP", "Người thanh toán không thuộc chuyến đi này.");
        }

        String category = normalizeCategory(req.category());
        String splitMethod = req.splitMethod().trim().toUpperCase(Locale.ROOT);
        List<ExpenseSplitEngine.ComputedSplit> computed = splitEngine.compute(
            req.amountVnd(), splitMethod, req.participants(), memberMap.keySet()
        );

        List<FinanceExpenseSplit> existingSplits = splitRepo.findByExpenseIdOrderByMemberIdAsc(exp.getId());
        boolean balanceAffected = exp.getAmountVnd() != req.amountVnd()
            || !exp.getPaidByMemberId().equals(req.paidByMemberId())
            || !exp.getSplitMethod().equalsIgnoreCase(splitMethod)
            || splitsDiffer(existingSplits, computed);

        boolean hasConfirmedSettlements = settlementRepo.existsByTripIdAndStatus(tripId, "CONFIRMED");
        if (hasConfirmedSettlements && balanceAffected) {
            throw new BusinessException(
                HttpStatus.CONFLICT,
                "EXPENSE_LOCKED_BY_SETTLEMENT",
                "Chuyến đi đã có giao dịch thanh toán công nợ được xác nhận. Không thể thay đổi số tiền, người trả hoặc cách chia của khoản chi cũ; bạn vẫn có thể sửa tiêu đề, mô tả, danh mục hoặc thêm khoản chi mới."
            );
        }

        LocalDate date = req.expenseDate() != null ? req.expenseDate() : exp.getExpenseDate();
        exp.updateFields(
            req.title().trim(),
            sanitizeText(req.description(), 2000),
            category,
            req.amountVnd(),
            req.paidByMemberId(),
            date,
            splitMethod,
            sanitizeText(req.receiptUrl(), 500)
        );
        exp = expenseRepo.save(exp);

        if (balanceAffected) {
            splitRepo.deleteByExpenseId(exp.getId());
            splitRepo.flush();
            for (ExpenseSplitEngine.ComputedSplit c : computed) {
                splitRepo.save(new FinanceExpenseSplit(exp.getId(), c.memberId(), c.owedAmountVnd(), c.percentageBps(), c.shares()));
            }
        }

        String warning = hasConfirmedSettlements
            ? "Chuyến đi đã có giao dịch thanh toán công nợ được xác nhận. Chỉ thông tin mô tả khoản chi được cập nhật; số dư công nợ được giữ nguyên."
            : null;

        auditRepo.save(new FinanceAuditLog(tripId, userId, "EXPENSE_UPDATED", "FINANCE_EXPENSE", String.valueOf(exp.getId()),
            exp.getTitle() + " (" + exp.getAmountVnd() + " VND)"));

        return toExpenseDto(exp, memberMap, warning);
    }

    @Transactional
    public FinanceExpenseDto cancelExpense(Long userId, Long tripId, Long expenseId) {
        AuthorizedTrip at = auth.requireEdit(userId, tripId);
        FinanceExpense exp = expenseRepo.findByIdAndTripId(expenseId, tripId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "EXPENSE_NOT_FOUND", "Không tìm thấy khoản chi."));
        if ("CANCELLED".equals(exp.getStatus())) {
            return toExpenseDto(exp, loadTripMembersMap(tripId), null);
        }
        Map<Long, TripMember> memberMap = loadTripMembersMap(tripId);
        if (!canModifyExpense(userId, at.role(), exp, memberMap)) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "EXPENSE_CANCEL_FORBIDDEN",
                "Chỉ chủ chuyến đi, người tạo khoản chi hoặc người đã thanh toán mới được hủy khoản chi này.");
        }
        if (settlementRepo.existsByTripIdAndStatus(tripId, "CONFIRMED")) {
            throw new BusinessException(
                HttpStatus.CONFLICT,
                "EXPENSE_LOCKED_BY_SETTLEMENT",
                "Chuyến đi đã có giao dịch thanh toán công nợ được xác nhận nên không thể hủy khoản chi này."
            );
        }
        exp.cancel();
        exp = expenseRepo.save(exp);

        auditRepo.save(new FinanceAuditLog(tripId, userId, "EXPENSE_CANCELLED", "FINANCE_EXPENSE", String.valueOf(exp.getId()),
            "Hủy khoản chi: " + exp.getTitle()));

        return toExpenseDto(exp, memberMap, null);
    }

    @Transactional(readOnly = true)
    public ExpenseSummaryDto getExpenseSummary(Long userId, Long tripId) {
        auth.requireView(userId, tripId);
        List<FinanceExpense> all = expenseRepo.findByTripIdOrderByExpenseDateDescIdDesc(tripId);
        int memberCount = Math.max(1, memberRepo.findAllByTripIdOrderByIdAsc(tripId).size());

        long totalActive = 0L;
        int activeCount = 0;
        int cancelledCount = 0;
        Map<String, Long> byCategory = new LinkedHashMap<>();
        for (String cat : Phase06bFinanceDtos.VALID_CATEGORIES) byCategory.put(cat, 0L);
        Map<LocalDate, long[]> byDate = new TreeMap<>();

        for (FinanceExpense e : all) {
            if ("ACTIVE".equals(e.getStatus())) {
                activeCount++;
                totalActive += e.getAmountVnd();
                byCategory.merge(e.getCategory(), e.getAmountVnd(), Long::sum);
                byDate.computeIfAbsent(e.getExpenseDate(), d -> new long[]{0L, 0L});
                byDate.get(e.getExpenseDate())[0] += e.getAmountVnd();
                byDate.get(e.getExpenseDate())[1] += 1L;
            } else {
                cancelledCount++;
            }
        }
        long avgPerMember = totalActive / memberCount;
        List<DailySpendDto> daily = byDate.entrySet().stream()
            .map(e -> new DailySpendDto(e.getKey(), e.getValue()[0], (int) e.getValue()[1]))
            .toList();

        return new ExpenseSummaryDto(tripId, SUPPORTED_CURRENCY, totalActive, activeCount, cancelledCount, avgPerMember, byCategory, daily);
    }

    @Transactional(readOnly = true)
    public String exportExpensesCsv(Long userId, Long tripId) {
        auth.requireView(userId, tripId);
        Map<Long, TripMember> memberMap = loadTripMembersMap(tripId);
        List<FinanceExpense> active = expenseRepo.findByTripIdAndStatusOrderByExpenseDateDescIdDesc(tripId, "ACTIVE");
        List<Long> ids = active.stream().map(FinanceExpense::getId).toList();
        Map<Long, List<FinanceExpenseSplit>> splitsMap = ids.isEmpty()
            ? Map.of()
            : splitRepo.findByExpenseIdInOrderByExpenseIdAscMemberIdAsc(ids).stream()
                .collect(Collectors.groupingBy(FinanceExpenseSplit::getExpenseId));

        StringBuilder sb = new StringBuilder();
        sb.append('\uFEFF'); // UTF-8 BOM for Excel Vietnamese support
        sb.append("Ngay,Khoan chi,Danh muc,Nguoi thanh toan,Tong tien (VND),Phan chia,Ghi chu\n");
        for (FinanceExpense e : active) {
            String payerName = memberMap.containsKey(e.getPaidByMemberId())
                ? memberMap.get(e.getPaidByMemberId()).getName() : ("#" + e.getPaidByMemberId());
            String splitSummary = splitsMap.getOrDefault(e.getId(), List.of()).stream()
                .map(s -> (memberMap.containsKey(s.getMemberId()) ? memberMap.get(s.getMemberId()).getName() : ("#" + s.getMemberId()))
                    + ": " + s.getOwedAmountVnd() + " VND")
                .collect(Collectors.joining(" | "));
            sb.append(csvCell(e.getExpenseDate().toString())).append(',')
              .append(csvCell(e.getTitle())).append(',')
              .append(csvCell(e.getCategory())).append(',')
              .append(csvCell(payerName)).append(',')
              .append(e.getAmountVnd()).append(',')
              .append(csvCell(splitSummary)).append(',')
              .append(csvCell(Objects.toString(e.getDescription(), "")))
              .append('\n');
        }
        return sb.toString();
    }

    // ==================== T066: NET BALANCES & DEBT SIMPLIFICATION ====================

    @Transactional(readOnly = true)
    public TripBalancesResponse getBalances(Long userId, Long tripId) {
        auth.requireView(userId, tripId);
        List<TripMember> members = memberRepo.findAllByTripIdOrderByIdAsc(tripId);
        List<FinanceExpense> activeExpenses = expenseRepo.findByTripIdAndStatusOrderByExpenseDateDescIdDesc(tripId, "ACTIVE");
        List<Long> expIds = activeExpenses.stream().map(FinanceExpense::getId).toList();
        List<FinanceExpenseSplit> splits = expIds.isEmpty()
            ? List.of()
            : splitRepo.findByExpenseIdInOrderByExpenseIdAscMemberIdAsc(expIds);
        List<FinanceSettlement> confirmed = settlementRepo.findByTripIdAndStatusOrderByCreatedAtDescIdDesc(tripId, "CONFIRMED");

        DebtSimplificationEngine.BalanceComputationResult res = debtEngine.compute(
            members, activeExpenses, splits, confirmed, SUPPORTED_CURRENCY
        );
        return new TripBalancesResponse(
            tripId,
            SUPPORTED_CURRENCY,
            res.totalActiveExpensesVnd(),
            res.netBalanceCheckSumVnd(),
            res.memberBalances(),
            res.suggestions(),
            "Phương án đơn giản hóa công nợ bằng thuật toán ghép cặp Greedy (bảo toàn chính xác Net Balance của mọi thành viên)."
        );
    }

    // ==================== T067: DEBT SETTLEMENT MANAGEMENT ====================

    @Transactional(readOnly = true)
    public List<SettlementDto> listSettlements(Long userId, Long tripId) {
        auth.requireView(userId, tripId);
        Map<Long, TripMember> memberMap = loadTripMembersMap(tripId);
        return settlementRepo.findByTripIdOrderByCreatedAtDescIdDesc(tripId).stream()
            .map(s -> toSettlementDto(s, memberMap, null))
            .toList();
    }

    @Transactional
    public SettlementDto createSettlement(Long userId, Long tripId, SettlementCreateRequest req) {
        AuthorizedTrip at = auth.requireEdit(userId, tripId);
        Trip trip = auth.lockTripForUpdate(tripId);
        validateCurrency(req.currency());

        String idem = sanitizeText(req.idempotencyKey(), 80);
        if (idem != null) {
            Optional<FinanceSettlement> existing = settlementRepo.findByTripIdAndIdempotencyKey(tripId, idem);
            if (existing.isPresent()) {
                return toSettlementDto(existing.get(), loadTripMembersMap(tripId), null);
            }
        }

        if (req.fromMemberId().equals(req.toMemberId())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "SELF_SETTLEMENT_FORBIDDEN", "Không thể tự thanh toán công nợ cho chính mình.");
        }
        if (req.amountVnd() == null || req.amountVnd() <= 0) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_SETTLEMENT_AMOUNT", "Số tiền thanh toán phải lớn hơn 0 VND.");
        }
        String method = normalizePaymentMethod(req.paymentMethod());

        Map<Long, TripMember> memberMap = loadTripMembersMap(tripId);
        TripMember fromM = memberMap.get(req.fromMemberId());
        TripMember toM = memberMap.get(req.toMemberId());
        if (fromM == null || toM == null) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "MEMBER_NOT_IN_TRIP", "Người gửi và người nhận phải thuộc chuyến đi này.");
        }

        if (isActionableMember(fromM, trip)) {
            if (!fromM.getUserId().equals(userId)) {
                throw new BusinessException(HttpStatus.FORBIDDEN, "ONLY_PAYER_CAN_CREATE_SETTLEMENT",
                    "Chỉ chính người trả tiền mới có quyền tạo yêu cầu thanh toán này.");
            }
        } else if (!"OWNER".equals(at.role())) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "ONLY_OWNER_CAN_SETTLE_FOR_GUEST",
                "Chỉ chủ chuyến đi mới được ghi nhận thanh toán thay cho thành viên khách.");
        }

        // Hard overpayment guard accounting for existing PENDING settlements
        TripBalancesResponse bal = getBalances(userId, tripId);
        long debtorNet = bal.members().stream()
            .filter(m -> m.memberId().equals(req.fromMemberId()))
            .findFirst().map(MemberFinanceBalanceDto::netBalanceVnd).orElse(0L);
        long creditorNet = bal.members().stream()
            .filter(m -> m.memberId().equals(req.toMemberId()))
            .findFirst().map(MemberFinanceBalanceDto::netBalanceVnd).orElse(0L);

        List<FinanceSettlement> pendingList = settlementRepo.findByTripIdAndStatusOrderByCreatedAtDescIdDesc(tripId, "PENDING");
        long pendingOutgoing = pendingList.stream()
            .filter(p -> p.getFromMemberId().equals(req.fromMemberId()))
            .mapToLong(FinanceSettlement::getAmountVnd).sum();
        long pendingIncoming = pendingList.stream()
            .filter(p -> p.getToMemberId().equals(req.toMemberId()))
            .mapToLong(FinanceSettlement::getAmountVnd).sum();

        long debtorOwes = Math.max(0L, -debtorNet);
        long remainingPayable = Math.max(0L, debtorOwes - pendingOutgoing);
        if (req.amountVnd() > remainingPayable) {
            throw new BusinessException(
                HttpStatus.BAD_REQUEST,
                "SETTLEMENT_EXCEEDS_DEBT",
                "Số tiền thanh toán (" + String.format("%,d", req.amountVnd()) + " VND) vượt quá số nợ còn có thể trả ("
                    + String.format("%,d", remainingPayable) + " VND, đã tính " + String.format("%,d", pendingOutgoing)
                    + " VND đang chờ xác nhận)."
            );
        }

        long creditorReceivable = Math.max(0L, creditorNet);
        long remainingReceivable = Math.max(0L, creditorReceivable - pendingIncoming);
        if (creditorReceivable <= 0 || req.amountVnd() > remainingReceivable) {
            throw new BusinessException(
                HttpStatus.BAD_REQUEST,
                "SETTLEMENT_EXCEEDS_DEBT",
                "Người nhận chỉ còn được nhận tối đa " + String.format("%,d", remainingReceivable)
                    + " VND (đã tính " + String.format("%,d", pendingIncoming) + " VND đang chờ xác nhận)."
            );
        }

        FinanceSettlement s = settlementRepo.save(new FinanceSettlement(
            tripId, req.fromMemberId(), req.toMemberId(), req.amountVnd(), SUPPORTED_CURRENCY,
            method, sanitizeText(req.paymentReference(), 160), sanitizeText(req.notes(), 400),
            idem, userId
        ));

        auditRepo.save(new FinanceAuditLog(tripId, userId, "SETTLEMENT_CREATED", "FINANCE_SETTLEMENT", String.valueOf(s.getId()),
            "Đề nghị thanh toán " + s.getAmountVnd() + " VND (" + method + ")"));

        if (toM.getUserId() != null && !toM.getUserId().equals(userId)) {
            String fromName = fromM.getName();
            emitNotif(new DomainNotificationEvent(
                toM.getUserId(), userId, "SETTLEMENT_REQUESTED", "FINANCE", "HIGH",
                "Yêu cầu xác nhận thanh toán",
                fromName + " đã gửi thanh toán " + String.format("%,d", s.getAmountVnd()) + " ₫ cho bạn. Vui lòng kiểm tra và xác nhận.",
                "TRIP", String.valueOf(tripId), "/app/split?tripId=" + tripId,
                "SET_REQ:" + s.getId(), null
            ));
        }

        return toSettlementDto(s, memberMap, null);
    }

    @Transactional
    public SettlementDto confirmSettlement(Long userId, Long tripId, Long settlementId) {
        AuthorizedTrip at = auth.requireEdit(userId, tripId);
        Trip trip = auth.lockTripForUpdate(tripId);
        FinanceSettlement s = settlementRepo.findByIdAndTripId(settlementId, tripId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "SETTLEMENT_NOT_FOUND", "Không tìm thấy giao dịch thanh toán."));

        Map<Long, TripMember> memberMap = loadTripMembersMap(tripId);
        TripMember sender = memberMap.get(s.getFromMemberId());
        TripMember recipient = memberMap.get(s.getToMemberId());

        if (sender != null && sender.getUserId() != null && sender.getUserId().equals(userId)) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "CANNOT_SELF_CONFIRM_SETTLEMENT",
                "Người trả tiền không được tự xác nhận khoản thanh toán của chính mình.");
        }
        if (isActionableMember(recipient, trip)) {
            if (!recipient.getUserId().equals(userId)) {
                throw new BusinessException(HttpStatus.FORBIDDEN, "ONLY_RECIPIENT_CAN_CONFIRM",
                    "Chỉ người nhận tiền mới có quyền xác nhận giao dịch thanh toán này.");
            }
        } else if (!"OWNER".equals(at.role())) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "ONLY_OWNER_CAN_CONFIRM_FOR_GUEST",
                "Chỉ chủ chuyến đi mới được xác nhận thay cho thành viên khách.");
        }

        if (!"PENDING".equals(s.getStatus())) {
            throw new BusinessException(HttpStatus.CONFLICT, "SETTLEMENT_ALREADY_PROCESSED",
                "Giao dịch thanh toán này đã được xử lý trước đó và không thể xác nhận lại.");
        }

        // Re-check live debt balance before confirming
        TripBalancesResponse bal = getBalances(userId, tripId);
        long debtorNet = bal.members().stream()
            .filter(m -> m.memberId().equals(s.getFromMemberId()))
            .findFirst().map(MemberFinanceBalanceDto::netBalanceVnd).orElse(0L);
        long debtorOwes = Math.max(0L, -debtorNet);
        if (s.getAmountVnd() > debtorOwes) {
            throw new BusinessException(
                HttpStatus.CONFLICT,
                "SETTLEMENT_EXCEEDS_DEBT",
                "Không thể xác nhận vì số tiền thanh toán (" + String.format("%,d", s.getAmountVnd())
                    + " VND) vượt quá số nợ hiện tại (" + String.format("%,d", debtorOwes) + " VND)."
            );
        }

        // Atomic status transition PENDING -> CONFIRMED (prevents double-confirm under concurrency)
        int updated = settlementRepo.confirmAtomicallyIfPending(settlementId, tripId, userId, Instant.now());
        if (updated == 0) {
            throw new BusinessException(HttpStatus.CONFLICT, "SETTLEMENT_ALREADY_PROCESSED",
                "Giao dịch thanh toán này đã được xử lý trước đó và không thể xác nhận lại.");
        }

        FinanceSettlement refreshed = settlementRepo.findByIdAndTripId(settlementId, tripId).orElseThrow();
        auditRepo.save(new FinanceAuditLog(tripId, userId, "SETTLEMENT_CONFIRMED", "FINANCE_SETTLEMENT", String.valueOf(settlementId),
            "Xác nhận đã nhận " + refreshed.getAmountVnd() + " VND"));
        if (sender != null && sender.getUserId() != null && !sender.getUserId().equals(userId)) {
            String recName = recipient != null ? recipient.getName() : "Thành viên";
            emitNotif(new DomainNotificationEvent(
                sender.getUserId(), userId, "SETTLEMENT_CONFIRMED", "FINANCE", "NORMAL",
                "Thanh toán đã được xác nhận",
                recName + " đã xác nhận nhận đủ " + String.format("%,d", refreshed.getAmountVnd()) + " ₫.",
                "TRIP", String.valueOf(tripId), "/app/split?tripId=" + tripId,
                "SET_CONF:" + settlementId, null
            ));
        }
        return toSettlementDto(refreshed, memberMap, null);
    }

    @Transactional
    public SettlementDto rejectSettlement(Long userId, Long tripId, Long settlementId) {
        AuthorizedTrip at = auth.requireEdit(userId, tripId);
        Trip trip = auth.lockTripForUpdate(tripId);
        FinanceSettlement s = settlementRepo.findByIdAndTripId(settlementId, tripId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "SETTLEMENT_NOT_FOUND", "Không tìm thấy giao dịch thanh toán."));
        if (!"PENDING".equals(s.getStatus())) {
            throw new BusinessException(HttpStatus.CONFLICT, "SETTLEMENT_NOT_PENDING", "Chỉ có thể từ chối giao dịch đang chờ xác nhận.");
        }
        Map<Long, TripMember> memberMap = loadTripMembersMap(tripId);
        TripMember sender = memberMap.get(s.getFromMemberId());
        TripMember recipient = memberMap.get(s.getToMemberId());
        if (sender != null && sender.getUserId() != null && sender.getUserId().equals(userId)) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "CANNOT_SELF_CONFIRM_SETTLEMENT",
                "Người trả tiền không được tự từ chối khoản thanh toán của chính mình. Hãy dùng chức năng Hủy.");
        }
        if (isActionableMember(recipient, trip)) {
            if (!recipient.getUserId().equals(userId)) {
                throw new BusinessException(HttpStatus.FORBIDDEN, "ONLY_RECIPIENT_CAN_REJECT",
                    "Chỉ người nhận tiền mới có quyền từ chối giao dịch này.");
            }
        } else if (!"OWNER".equals(at.role())) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "ONLY_OWNER_CAN_REJECT_FOR_GUEST",
                "Chỉ chủ chuyến đi mới được từ chối thay cho thành viên khách.");
        }
        s.markRejected(userId);
        s = settlementRepo.save(s);
        auditRepo.save(new FinanceAuditLog(tripId, userId, "SETTLEMENT_REJECTED", "FINANCE_SETTLEMENT", String.valueOf(settlementId),
            "Từ chối giao dịch " + s.getAmountVnd() + " VND"));
        if (sender != null && sender.getUserId() != null && !sender.getUserId().equals(userId)) {
            String recName = recipient != null ? recipient.getName() : "Thành viên";
            emitNotif(new DomainNotificationEvent(
                sender.getUserId(), userId, "SETTLEMENT_REJECTED", "FINANCE", "NORMAL",
                "Thanh toán bị từ chối",
                recName + " đã từ chối yêu cầu thanh toán " + String.format("%,d", s.getAmountVnd()) + " ₫.",
                "TRIP", String.valueOf(tripId), "/app/split?tripId=" + tripId,
                "SET_REJ:" + settlementId, null
            ));
        }
        return toSettlementDto(s, memberMap, null);
    }

    @Transactional
    public SettlementDto cancelSettlement(Long userId, Long tripId, Long settlementId) {
        AuthorizedTrip at = auth.requireEdit(userId, tripId);
        auth.lockTripForUpdate(tripId);
        FinanceSettlement s = settlementRepo.findByIdAndTripId(settlementId, tripId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "SETTLEMENT_NOT_FOUND", "Không tìm thấy giao dịch thanh toán."));
        if (!userId.equals(s.getCreatedByUserId()) && !"OWNER".equals(at.role())) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "ONLY_CREATOR_OR_OWNER_CAN_CANCEL",
                "Chỉ người tạo yêu cầu hoặc chủ chuyến đi mới có quyền hủy giao dịch thanh toán này.");
        }
        if (!"PENDING".equals(s.getStatus())) {
            throw new BusinessException(HttpStatus.CONFLICT, "SETTLEMENT_NOT_PENDING", "Không thể hủy giao dịch đã xác nhận hoặc đã đóng.");
        }
        s.markCancelled();
        s = settlementRepo.save(s);
        auditRepo.save(new FinanceAuditLog(tripId, userId, "SETTLEMENT_CANCELLED", "FINANCE_SETTLEMENT", String.valueOf(settlementId),
            "Hủy yêu cầu thanh toán " + s.getAmountVnd() + " VND"));
        return toSettlementDto(s, loadTripMembersMap(tripId), null);
    }

    // ==================== T069: AI FINANCIAL CONTEXT (0 CREDIT) ====================

    @Transactional
    public AiFinancialContextDto getAiFinancialContext(Long userId, Long tripId) {
        BudgetSummaryDto summary = getBudgetSummary(userId, tripId);
        LocalDate today = LocalDate.now();
        List<UnlockedActivityRef> unlocked = activityRepo.findAllByTripIdOrderByActivityDateAscStartTimeAscIdAsc(tripId).stream()
            .filter(a -> !a.isLocked() && !"COMPLETED".equalsIgnoreCase(a.getStatus()))
            .filter(a -> a.getActivityDate() == null || !a.getActivityDate().isBefore(today.minusDays(1)))
            .map(a -> new UnlockedActivityRef(a.getId(), a.getActivityDate(), a.getTitle(), a.getCategory(), a.getEstimatedCostVnd()))
            .toList();
        long estRemaining = unlocked.stream().mapToLong(UnlockedActivityRef::estimatedCostVnd).sum();
        long available = Math.max(0L, summary.totalBudgetVnd() - summary.actualExpensesVnd());

        return new AiFinancialContextDto(
            tripId,
            summary.currency(),
            summary.totalBudgetVnd(),
            summary.actualExpensesVnd(),
            estRemaining,
            available,
            summary.overbudgetCategories(),
            unlocked,
            "Chỉ gửi tổng ngân sách, chi tiêu tổng hợp và hoạt động chưa khóa sang AI; không gửi thông tin ngân hàng hay công nợ cá nhân."
        );
    }

    // ==================== HELPERS ====================

    private TripBudget getOrCreateBudget(Trip trip) {
        return budgetRepo.findByTripId(trip.getId()).orElseGet(() -> {
            long aiBaseline = 0L;
            if (trip.getSourceAiItineraryId() != null) {
                aiBaseline = aiItineraryRepo.findById(trip.getSourceAiItineraryId())
                    .map(AiItinerary::getEstimatedTotalCostVnd).orElse(0L);
            }
            long initialTotal = trip.getBudgetVnd() > 0 ? trip.getBudgetVnd() : aiBaseline;
            try {
                return budgetInitializer.createInNewTx(trip.getId(), initialTotal, aiBaseline);
            } catch (org.springframework.dao.DataIntegrityViolationException ignored) {
                return budgetRepo.findByTripId(trip.getId())
                    .orElseThrow(() -> new BusinessException(
                        HttpStatus.CONFLICT,
                        "BUDGET_INIT_FAILED",
                        "Không thể khởi tạo ngân sách chuyến đi. Vui lòng thử lại."
                    ));
            }
        });
    }

    private boolean canModifyExpense(Long userId, String role, FinanceExpense exp, Map<Long, TripMember> memberMap) {
        if ("OWNER".equals(role)) return true;
        if (userId.equals(exp.getCreatedByUserId())) return true;
        TripMember payer = memberMap.get(exp.getPaidByMemberId());
        return payer != null && userId.equals(payer.getUserId());
    }

    private boolean splitsDiffer(List<FinanceExpenseSplit> existing, List<ExpenseSplitEngine.ComputedSplit> next) {
        if (existing.size() != next.size()) return true;
        Map<Long, Long> oldMap = new HashMap<>();
        for (FinanceExpenseSplit s : existing) {
            oldMap.put(s.getMemberId(), s.getOwedAmountVnd());
        }
        for (ExpenseSplitEngine.ComputedSplit c : next) {
            Long oldAmt = oldMap.get(c.memberId());
            if (oldAmt == null || oldAmt.longValue() != c.owedAmountVnd()) {
                return true;
            }
        }
        return false;
    }

    private boolean isActionableMember(TripMember member, Trip trip) {
        return member != null && member.getUserId() != null && auth.isActiveParticipant(trip, member.getUserId());
    }

    private Map<Long, TripMember> loadTripMembersMap(Long tripId) {
        List<TripMember> list = memberRepo.findAllByTripIdOrderByIdAsc(tripId);
        Map<Long, TripMember> map = new LinkedHashMap<>();
        for (TripMember m : list) map.put(m.getId(), m);
        return map;
    }

    private void validateCurrency(String raw) {
        if (raw != null && !raw.isBlank() && !SUPPORTED_CURRENCY.equalsIgnoreCase(raw.trim())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "UNSUPPORTED_CURRENCY",
                "Phase 06B hiện chỉ hỗ trợ đơn vị tiền tệ VND (không hỗ trợ cộng gộp ngoại tệ khác).");
        }
    }

    private void validateReceiptUrl(String url) {
        if (url == null || url.isBlank()) return;
        String trimmed = url.trim().toLowerCase(Locale.ROOT);
        if (!trimmed.startsWith("https://") && !trimmed.startsWith("http://")) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_RECEIPT_URL",
                "Đường dẫn hóa đơn phải bắt đầu bằng https:// hoặc http://.");
        }
    }

    private String normalizeCategory(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_CATEGORY", "Vui lòng chọn danh mục chi tiêu.");
        }
        String c = raw.trim().toUpperCase(Locale.ROOT);
        if (!Phase06bFinanceDtos.VALID_CATEGORIES.contains(c)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_CATEGORY", "Danh mục chi tiêu không hợp lệ: " + raw);
        }
        return c;
    }

    private String normalizePaymentMethod(String raw) {
        if (raw == null || raw.isBlank()) return "BANK_TRANSFER";
        String m = raw.trim().toUpperCase(Locale.ROOT);
        if (!Phase06bFinanceDtos.VALID_PAYMENT_METHODS.contains(m)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_PAYMENT_METHOD", "Phương thức thanh toán không hợp lệ: " + raw);
        }
        return m;
    }

    private String sanitizeText(String raw, int maxLen) {
        if (raw == null) return null;
        String t = raw.trim();
        if (t.isEmpty()) return null;
        return t.length() > maxLen ? t.substring(0, maxLen) : t;
    }

    private String csvCell(String raw) {
        String val = raw == null ? "" : raw.replace("\r", " ").replace("\n", " ");
        if (!val.isEmpty()) {
            char first = val.charAt(0);
            if (first == '=' || first == '+' || first == '-' || first == '@' || first == '\t') {
                val = "'" + val;
            }
        }
        return "\"" + val.replace("\"", "\"\"") + "\"";
    }

    private TripBudgetDto toBudgetDto(TripBudget b) {
        return new TripBudgetDto(b.getTripId(), b.getTotalBudgetVnd(), b.getAiBaselineBudgetVnd(),
            b.getReserveBudgetVnd(), b.getCurrency(), b.getVersion(), b.getUpdatedAt());
    }

    private FinanceExpenseDto toExpenseDto(FinanceExpense exp, Map<Long, TripMember> memberMap, String warning) {
        List<FinanceExpenseSplit> splits = splitRepo.findByExpenseIdOrderByMemberIdAsc(exp.getId());
        return toExpenseDto(exp, splits, memberMap, warning);
    }

    private FinanceExpenseDto toExpenseDto(
        FinanceExpense exp, List<FinanceExpenseSplit> splits, Map<Long, TripMember> memberMap, String warning
    ) {
        String payerName = memberMap.containsKey(exp.getPaidByMemberId())
            ? memberMap.get(exp.getPaidByMemberId()).getName() : ("#" + exp.getPaidByMemberId());
        List<ExpenseSplitDto> splitDtos = splits.stream()
            .map(s -> new ExpenseSplitDto(
                s.getMemberId(),
                memberMap.containsKey(s.getMemberId()) ? memberMap.get(s.getMemberId()).getName() : ("#" + s.getMemberId()),
                s.getOwedAmountVnd(),
                s.getPercentageBps() != null ? s.getPercentageBps() / 100.0 : null,
                s.getShares()
            )).toList();
        return new FinanceExpenseDto(
            exp.getId(), exp.getTripId(), exp.getTitle(), exp.getDescription(), exp.getCategory(),
            exp.getAmountVnd(), exp.getCurrency(), exp.getPaidByMemberId(), payerName,
            exp.getExpenseDate(), exp.getSplitMethod(), exp.getRelatedActivityId(), exp.getRelatedAccommodationId(),
            exp.getReceiptUrl(), exp.getStatus(), exp.getVersion(), exp.getCreatedAt(), exp.getUpdatedAt(),
            splitDtos, warning
        );
    }

    private SettlementDto toSettlementDto(FinanceSettlement s, Map<Long, TripMember> memberMap, String warning) {
        String fromName = memberMap.containsKey(s.getFromMemberId()) ? memberMap.get(s.getFromMemberId()).getName() : ("#" + s.getFromMemberId());
        String toName = memberMap.containsKey(s.getToMemberId()) ? memberMap.get(s.getToMemberId()).getName() : ("#" + s.getToMemberId());
        return new SettlementDto(
            s.getId(), s.getTripId(), s.getFromMemberId(), fromName, s.getToMemberId(), toName,
            s.getAmountVnd(), s.getCurrency(), s.getPaymentMethod(), s.getPaymentReference(), s.getNotes(),
            s.getStatus(), s.getCreatedByUserId(), s.getConfirmedByUserId(), s.getPaidAt(), s.getConfirmedAt(),
            s.getVersion(), warning
        );
    }
}
