package vn.tripmate.finance;

import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import vn.tripmate.account.AccountService;
import vn.tripmate.common.ApiResponse;
import vn.tripmate.finance.dto.Phase06bFinanceDtos.*;
import vn.tripmate.finance.service.TripFinanceService;

import java.nio.charset.StandardCharsets;
import java.security.Principal;
import java.time.LocalDate;
import java.util.List;

/**
 * Phase 06B REST Controller:
 * - Budget & Category Allocations (/api/trips/{tripId}/budget/**)
 * - Actual Expenses, 4-Mode Splitting, Preview & CSV Export (/api/trips/{tripId}/finance/expenses/**)
 * - Net Balances & Debt Simplification (/api/trips/{tripId}/finance/balances|debts|settlement-suggestions)
 * - Debt Settlement Workflow (/api/trips/{tripId}/finance/settlements/**)
 * - AI Financial Context (/api/trips/{tripId}/finance/ai-context)
 */
@RestController
public class TripFinanceController {
    private final TripFinanceService finance;
    private final AccountService accounts;

    public TripFinanceController(TripFinanceService finance, AccountService accounts) {
        this.finance = finance;
        this.accounts = accounts;
    }

    private Long currentUserId(Principal p) {
        return accounts.getByEmail(p.getName()).getId();
    }

    // ---- Budget (T063) ----

    @GetMapping("/api/trips/{tripId}/budget")
    public ApiResponse<TripBudgetDto> getBudget(Principal p, @PathVariable Long tripId) {
        return ApiResponse.ok("Ngân sách chuyến đi.", finance.getBudget(currentUserId(p), tripId));
    }

    @PutMapping("/api/trips/{tripId}/budget")
    public ApiResponse<TripBudgetDto> updateBudget(
        Principal p, @PathVariable Long tripId, @Valid @RequestBody TripBudgetUpdateRequest req
    ) {
        return ApiResponse.ok("Đã cập nhật ngân sách chuyến đi.", finance.updateBudget(currentUserId(p), tripId, req));
    }

    @GetMapping("/api/trips/{tripId}/budget/allocations")
    public ApiResponse<List<BudgetAllocationDto>> getAllocations(Principal p, @PathVariable Long tripId) {
        return ApiResponse.ok("Phân bổ ngân sách theo danh mục.", finance.getAllocations(currentUserId(p), tripId));
    }

    @PutMapping("/api/trips/{tripId}/budget/allocations")
    public ApiResponse<List<BudgetAllocationDto>> updateAllocations(
        Principal p, @PathVariable Long tripId, @Valid @RequestBody BudgetAllocationsUpdateRequest req
    ) {
        return ApiResponse.ok("Đã cập nhật phân bổ ngân sách.", finance.updateAllocations(currentUserId(p), tripId, req));
    }

    @GetMapping("/api/trips/{tripId}/budget/summary")
    public ApiResponse<BudgetSummaryDto> getBudgetSummary(Principal p, @PathVariable Long tripId) {
        return ApiResponse.ok("Tổng hợp ngân sách và chi tiêu thực tế.", finance.getBudgetSummary(currentUserId(p), tripId));
    }

    // ---- Expenses & Splitting (T064 & T065) ----

    @PostMapping("/api/trips/{tripId}/finance/expenses/preview-split")
    public ApiResponse<SplitPreviewResponse> previewSplit(
        Principal p, @PathVariable Long tripId, @Valid @RequestBody SplitPreviewRequest req
    ) {
        return ApiResponse.ok("Xem trước kết quả chia tiền (0 Credit).", finance.previewSplit(currentUserId(p), tripId, req));
    }

    @GetMapping("/api/trips/{tripId}/finance/expenses")
    public ApiResponse<ExpensePageDto> listExpenses(
        Principal p,
        @PathVariable Long tripId,
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) Long payerMemberId,
        @RequestParam(required = false) Long participantMemberId,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
        @RequestParam(defaultValue = "false") boolean includeCancelled,
        @RequestParam(defaultValue = "date_desc") String sort,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        return ApiResponse.ok("Danh sách khoản chi.", finance.listExpenses(
            currentUserId(p), tripId, q, category, payerMemberId, participantMemberId,
            fromDate, toDate, includeCancelled, sort, page, size
        ));
    }

    @PostMapping("/api/trips/{tripId}/finance/expenses")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<FinanceExpenseDto> createExpense(
        Principal p, @PathVariable Long tripId, @Valid @RequestBody ExpenseUpsertRequest req
    ) {
        return ApiResponse.ok("Đã ghi nhận khoản chi thành công.", finance.createExpense(currentUserId(p), tripId, req));
    }

    @GetMapping("/api/trips/{tripId}/finance/expenses/summary")
    public ApiResponse<ExpenseSummaryDto> getExpenseSummary(Principal p, @PathVariable Long tripId) {
        return ApiResponse.ok("Thống kê chi tiêu chuyến đi.", finance.getExpenseSummary(currentUserId(p), tripId));
    }

    @GetMapping("/api/trips/{tripId}/finance/expenses/export.csv")
    public ResponseEntity<byte[]> exportCsv(Principal p, @PathVariable Long tripId) {
        String csv = finance.exportExpensesCsv(currentUserId(p), tripId);
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"tripmate-trip-" + tripId + "-expenses.csv\"")
            .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
            .body(csv.getBytes(StandardCharsets.UTF_8));
    }

    @GetMapping("/api/trips/{tripId}/finance/expenses/{expenseId}")
    public ApiResponse<FinanceExpenseDto> getExpense(Principal p, @PathVariable Long tripId, @PathVariable Long expenseId) {
        return ApiResponse.ok("Chi tiết khoản chi.", finance.getExpense(currentUserId(p), tripId, expenseId));
    }

    @PatchMapping("/api/trips/{tripId}/finance/expenses/{expenseId}")
    public ApiResponse<FinanceExpenseDto> updateExpense(
        Principal p, @PathVariable Long tripId, @PathVariable Long expenseId, @Valid @RequestBody ExpenseUpsertRequest req
    ) {
        return ApiResponse.ok("Đã cập nhật khoản chi và tính lại công nợ.", finance.updateExpense(currentUserId(p), tripId, expenseId, req));
    }

    @DeleteMapping("/api/trips/{tripId}/finance/expenses/{expenseId}")
    public ApiResponse<FinanceExpenseDto> cancelExpense(Principal p, @PathVariable Long tripId, @PathVariable Long expenseId) {
        return ApiResponse.ok("Đã hủy khoản chi và cập nhật lại công nợ.", finance.cancelExpense(currentUserId(p), tripId, expenseId));
    }

    // ---- Balances & Debt Simplification (T066) ----

    @GetMapping("/api/trips/{tripId}/finance/balances")
    public ApiResponse<TripBalancesResponse> getBalances(Principal p, @PathVariable Long tripId) {
        return ApiResponse.ok("Số dư công nợ các thành viên.", finance.getBalances(currentUserId(p), tripId));
    }

    @GetMapping("/api/trips/{tripId}/finance/debts")
    public ApiResponse<List<DebtTransferSuggestionDto>> getDebts(Principal p, @PathVariable Long tripId) {
        return ApiResponse.ok("Đề xuất đơn giản hóa công nợ.", finance.getBalances(currentUserId(p), tripId).suggestions());
    }

    @GetMapping("/api/trips/{tripId}/finance/settlement-suggestions")
    public ApiResponse<List<DebtTransferSuggestionDto>> getSettlementSuggestions(Principal p, @PathVariable Long tripId) {
        return ApiResponse.ok("Gợi ý giao dịch thanh toán công nợ.", finance.getBalances(currentUserId(p), tripId).suggestions());
    }

    // ---- Debt Settlement Workflow (T067) ----

    @GetMapping("/api/trips/{tripId}/finance/settlements")
    public ApiResponse<List<SettlementDto>> listSettlements(Principal p, @PathVariable Long tripId) {
        return ApiResponse.ok("Lịch sử thanh toán công nợ.", finance.listSettlements(currentUserId(p), tripId));
    }

    @PostMapping("/api/trips/{tripId}/finance/settlements")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<SettlementDto> createSettlement(
        Principal p, @PathVariable Long tripId, @Valid @RequestBody SettlementCreateRequest req
    ) {
        return ApiResponse.ok("Đã tạo yêu cầu ghi nhận thanh toán (chờ người nhận xác nhận).",
            finance.createSettlement(currentUserId(p), tripId, req));
    }

    @PostMapping("/api/trips/{tripId}/finance/settlements/{settlementId}/confirm")
    public ApiResponse<SettlementDto> confirmSettlement(
        Principal p, @PathVariable Long tripId, @PathVariable Long settlementId
    ) {
        return ApiResponse.ok("Đã xác nhận thanh toán và cập nhật lại công nợ.",
            finance.confirmSettlement(currentUserId(p), tripId, settlementId));
    }

    @PostMapping("/api/trips/{tripId}/finance/settlements/{settlementId}/reject")
    public ApiResponse<SettlementDto> rejectSettlement(
        Principal p, @PathVariable Long tripId, @PathVariable Long settlementId
    ) {
        return ApiResponse.ok("Đã từ chối giao dịch thanh toán.",
            finance.rejectSettlement(currentUserId(p), tripId, settlementId));
    }

    @PostMapping("/api/trips/{tripId}/finance/settlements/{settlementId}/cancel")
    public ApiResponse<SettlementDto> cancelSettlement(
        Principal p, @PathVariable Long tripId, @PathVariable Long settlementId
    ) {
        return ApiResponse.ok("Đã hủy yêu cầu thanh toán.",
            finance.cancelSettlement(currentUserId(p), tripId, settlementId));
    }

    // ---- AI Financial Context (T069) ----

    @GetMapping("/api/trips/{tripId}/finance/ai-context")
    public ApiResponse<AiFinancialContextDto> getAiFinancialContext(Principal p, @PathVariable Long tripId) {
        return ApiResponse.ok("Ngữ cảnh tài chính cho AI tối ưu lịch trình (0 Credit).",
            finance.getAiFinancialContext(currentUserId(p), tripId));
    }
}
