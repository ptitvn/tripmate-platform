package vn.tripmate.billing;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.security.Principal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.billing.service.PaymentSandboxService;
import vn.tripmate.common.ApiResponse;

@RestController
public class PaymentController {

    private final PaymentSandboxService paymentService;
    private final UserRepository userRepository;

    public PaymentController(PaymentSandboxService paymentService, UserRepository userRepository) {
        this.paymentService = paymentService;
        this.userRepository = userRepository;
    }

    public record CreateOrderRequest(
        @NotBlank String packageCode,
        String paymentMethod,
        String idempotencyKey
    ) {}

    public record ConfirmSandboxRequest(
        @NotBlank String outcome,
        @NotBlank String signatureHash
    ) {}

    public record TogglePackageRequest(boolean active) {}

    @GetMapping("/api/billing/config")
    public ApiResponse<PaymentSandboxService.BillingConfigDto> getBillingConfig() {
        return ApiResponse.ok(
            "Cấu hình thanh toán.",
            new PaymentSandboxService.BillingConfigDto(paymentService.isSandboxEnabled(), paymentService.getMaxPaidOrdersPerDay())
        );
    }

    @GetMapping("/api/billing/packages")
    public ApiResponse<List<PaymentSandboxService.CreditPackageDto>> listActivePackages() {
        return ApiResponse.ok("Danh sách gói AI Credits.", paymentService.listActivePackages());
    }

    @PostMapping("/api/billing/orders")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<PaymentSandboxService.PaymentOrderDto> createOrder(
        Principal principal,
        @Valid @RequestBody CreateOrderRequest req
    ) {
        UserAccount user = requireUser(principal);
        return ApiResponse.ok(
            "Đã tạo đơn hàng thanh toán Sandbox.",
            paymentService.createOrder(user.getId(), req.packageCode(), req.paymentMethod(), req.idempotencyKey())
        );
    }

    @PostMapping("/api/billing/orders/{orderCode}/sandbox-confirm")
    public ApiResponse<PaymentSandboxService.PaymentOrderDto> confirmSandbox(
        Principal principal,
        @PathVariable String orderCode,
        @Valid @RequestBody ConfirmSandboxRequest req
    ) {
        UserAccount user = requireUser(principal);
        return ApiResponse.ok(
            "Đã cập nhật trạng thái đơn hàng Sandbox.",
            paymentService.confirmSandboxPayment(user.getId(), orderCode, req.outcome(), req.signatureHash())
        );
    }

    @GetMapping("/api/billing/orders")
    public ApiResponse<List<PaymentSandboxService.PaymentOrderDto>> listMyOrders(Principal principal) {
        UserAccount user = requireUser(principal);
        return ApiResponse.ok("Lịch sử đơn hàng mua Credit.", paymentService.listUserOrders(user.getId()));
    }

    @GetMapping("/api/admin/billing/orders")
    public ApiResponse<PaymentSandboxService.AdminBillingSummaryDto> adminOrders(
        @RequestParam(defaultValue = "ALL") String status,
        @RequestParam(defaultValue = "") String q
    ) {
        return ApiResponse.ok("Tổng hợp thanh toán (Sandbox).", paymentService.adminGetBillingSummary(status, q));
    }

    @GetMapping("/api/admin/billing/packages")
    public ApiResponse<List<PaymentSandboxService.CreditPackageDto>> adminPackages() {
        return ApiResponse.ok("Danh sách tất cả gói Credit.", paymentService.listAllPackages());
    }

    @PatchMapping("/api/admin/billing/packages/{code}")
    public ApiResponse<PaymentSandboxService.CreditPackageDto> adminTogglePackage(
        Principal principal,
        @PathVariable String code,
        @RequestBody TogglePackageRequest req
    ) {
        UserAccount admin = requireUser(principal);
        return ApiResponse.ok("Đã cập nhật trạng thái gói Credit.", paymentService.adminTogglePackage(admin.getId(), code, req.active()));
    }

    private UserAccount requireUser(Principal principal) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập.");
        }
        return userRepository.findByEmail(principal.getName().toLowerCase(java.util.Locale.ROOT))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Tài khoản không tồn tại."));
    }
}
