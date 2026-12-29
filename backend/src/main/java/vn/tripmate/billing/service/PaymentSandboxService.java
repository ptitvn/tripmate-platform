package vn.tripmate.billing.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.tripmate.admin.entity.AdminAuditLog;
import vn.tripmate.admin.repository.AdminAuditLogRepository;
import vn.tripmate.ai.entity.AiCreditTransaction;
import vn.tripmate.ai.entity.AiUserQuota;
import vn.tripmate.ai.repository.AiCreditTransactionRepository;
import vn.tripmate.ai.repository.AiUserQuotaRepository;
import vn.tripmate.ai.service.AiUsageService;
import vn.tripmate.billing.entity.CreditPackage;
import vn.tripmate.billing.entity.PaymentOrder;
import vn.tripmate.billing.repository.CreditPackageRepository;
import vn.tripmate.billing.repository.PaymentOrderRepository;

/**
 * Phase 10 (T128-T129): Sandbox Payment Checkout, HMAC Signature Verification,
 * Idempotency & Atomic Credit Ledger Grant.
 */
@Service
public class PaymentSandboxService {

    private static final Logger log = LoggerFactory.getLogger(PaymentSandboxService.class);
    private static final Set<String> ALLOWED_METHODS = Set.of("SANDBOX_QR", "SANDBOX_CARD", "SANDBOX_WALLET");

    private final CreditPackageRepository packageRepository;
    private final PaymentOrderRepository orderRepository;
    private final AiUserQuotaRepository quotaRepository;
    private final AiCreditTransactionRepository creditTxRepository;
    private final AdminAuditLogRepository auditLogRepository;
    private final AiUsageService aiUsageService;
    private final boolean sandboxEnabled;
    private final int maxPaidOrdersPerDay;
    private final int maxPendingOrders;
    private final String hmacSecret;

    public PaymentSandboxService(
        CreditPackageRepository packageRepository,
        PaymentOrderRepository orderRepository,
        AiUserQuotaRepository quotaRepository,
        AiCreditTransactionRepository creditTxRepository,
        AdminAuditLogRepository auditLogRepository,
        AiUsageService aiUsageService,
        Environment environment,
        @Value("${tripmate.payment.sandbox-enabled:false}") boolean sandboxEnabled,
        @Value("${tripmate.payment.max-paid-orders-per-day:${PAYMENT_SANDBOX_MAX_PAID_ORDERS_PER_DAY:5}}") int maxPaidOrdersPerDay,
        @Value("${tripmate.payment.max-pending-orders:${PAYMENT_SANDBOX_MAX_PENDING_ORDERS:10}}") int maxPendingOrders,
        @Value("${PAYMENT_SANDBOX_SECRET:}") String hmacSecret
    ) {
        this.packageRepository = packageRepository;
        this.orderRepository = orderRepository;
        this.quotaRepository = quotaRepository;
        this.creditTxRepository = creditTxRepository;
        this.auditLogRepository = auditLogRepository;
        this.aiUsageService = aiUsageService;
        this.sandboxEnabled = sandboxEnabled;
        this.maxPaidOrdersPerDay = Math.max(1, maxPaidOrdersPerDay);
        this.maxPendingOrders = Math.max(1, maxPendingOrders);

        boolean isTestProfile = environment != null
            && Arrays.stream(environment.getActiveProfiles()).anyMatch(p -> "test".equalsIgnoreCase(p));
        if (sandboxEnabled) {
            if (hmacSecret == null || hmacSecret.isBlank()) {
                if (!isTestProfile) {
                    throw new IllegalStateException(
                        "PAYMENT_SANDBOX_SECRET is required when PAYMENT_SANDBOX_ENABLED=true outside test profile."
                    );
                }
                this.hmacSecret = "test-only-sandbox-hmac-secret-do-not-use-in-production";
            } else {
                this.hmacSecret = hmacSecret;
            }
            log.warn("Payment sandbox mode is ENABLED (maxPaidOrdersPerDay={}) — orders do NOT process real money!", this.maxPaidOrdersPerDay);
        } else {
            this.hmacSecret = (hmacSecret == null) ? "" : hmacSecret;
        }
    }

    public boolean isSandboxEnabled() {
        return sandboxEnabled;
    }

    public int getMaxPaidOrdersPerDay() {
        return maxPaidOrdersPerDay;
    }

    public record BillingConfigDto(
        boolean sandboxEnabled,
        int maxPaidOrdersPerDay
    ) {}

    public record CreditPackageDto(
        String code,
        String name,
        int credits,
        long priceVnd,
        long avgPricePerCreditVnd,
        String description,
        String targetAudience,
        boolean active
    ) {}

    public record PaymentOrderDto(
        String id,
        String orderCode,
        Long userId,
        String packageCode,
        String packageName,
        int credits,
        long amountVnd,
        String currency,
        String provider,
        String paymentMethod,
        String status,
        boolean sandboxMode,
        String signatureHash,
        String creditTransactionId,
        String failureReason,
        Instant createdAt,
        Instant paidAt
    ) {}

    public record AdminBillingSummaryDto(
        boolean sandboxEnabled,
        long realRevenueVnd,
        long sandboxTotalAmountVnd,
        long totalPaidSandboxOrders,
        long totalPendingOrders,
        long totalFailedOrCancelledOrders,
        long totalSandboxCreditsGranted,
        List<PaymentOrderDto> orders
    ) {}

    @Transactional(readOnly = true)
    public List<CreditPackageDto> listActivePackages() {
        return packageRepository.findByActiveTrueOrderBySortOrderAsc().stream()
            .map(this::toPackageDto)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<CreditPackageDto> listAllPackages() {
        return packageRepository.findAllByOrderBySortOrderAsc().stream()
            .map(this::toPackageDto)
            .toList();
    }

    @Transactional
    public PaymentOrderDto createOrder(Long userId, String packageCode, String paymentMethod, String idempotencyKey) {
        ensureSandboxEnabled();

        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            Optional<PaymentOrder> existing = orderRepository.findByUserIdAndIdempotencyKey(userId, idempotencyKey.trim());
            if (existing.isPresent()) {
                return toOrderDto(existing.get());
            }
        }

        CreditPackage pkg = packageRepository.findById(packageCode == null ? "" : packageCode.trim().toUpperCase(Locale.ROOT))
            .filter(CreditPackage::isActive)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Gói Credit không tồn tại hoặc đã tạm ngưng bán."));

        String method = (paymentMethod == null || paymentMethod.isBlank())
            ? "SANDBOX_QR"
            : paymentMethod.trim().toUpperCase(Locale.ROOT);
        if (!ALLOWED_METHODS.contains(method)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Phương thức thanh toán Sandbox không hợp lệ.");
        }

        // G7.2: Serialize per-user PENDING order cap check under user quota lock
        aiUsageService.ensureWalletAndLock(userId);
        long pendingCount = orderRepository.countByUserIdAndStatus(userId, "PENDING");
        if (pendingCount >= maxPendingOrders) {
            throw new ResponseStatusException(
                HttpStatus.TOO_MANY_REQUESTS,
                "Bạn đang có quá nhiều đơn hàng chờ xác nhận (tối đa " + maxPendingOrders + " đơn). Vui lòng hoàn tất hoặc hủy đơn cũ."
            );
        }

        String id = UUID.randomUUID().toString();
        String orderCode = "TM-SBX-" + id.substring(0, 8).toUpperCase(Locale.ROOT);
        // Giá tiền và số Credit luôn lấy từ CreditPackage trong DB, tuyệt đối không tin giá từ Client
        String signature = computeHmac(orderCode, pkg.getPriceVnd(), "VND", userId);

        PaymentOrder order = new PaymentOrder(
            id,
            orderCode,
            userId,
            pkg.getCode(),
            pkg.getName(),
            pkg.getCredits(),
            pkg.getPriceVnd(),
            method,
            (idempotencyKey == null || idempotencyKey.isBlank()) ? null : idempotencyKey.trim(),
            signature
        );
        orderRepository.save(order);
        return toOrderDto(order);
    }

    @Transactional
    public PaymentOrderDto confirmSandboxPayment(Long userId, String orderCode, String outcome, String providedSignature) {
        ensureSandboxEnabled();

        PaymentOrder order = orderRepository.findByOrderCode(orderCode)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn hàng thanh toán."));

        if (!order.getUserId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Bạn không có quyền xác nhận đơn hàng này.");
        }

        String expectedSig = computeHmac(order.getOrderCode(), order.getAmountVnd(), order.getCurrency(), order.getUserId());
        if (providedSignature == null || !MessageDigest.isEqual(
            expectedSig.getBytes(StandardCharsets.UTF_8),
            providedSignature.trim().getBytes(StandardCharsets.UTF_8)
        )) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chữ ký xác thực đơn hàng không hợp lệ.");
        }

        // Idempotent replay protection: nếu đơn đã xử lý trước đó thì tuyệt đối không cộng Credit lần 2
        if (!"PENDING".equals(order.getStatus())) {
            return toOrderDto(order);
        }

        String normalizedOutcome = outcome == null ? "SUCCESS" : outcome.trim().toUpperCase(Locale.ROOT);
        if ("FAILED".equals(normalizedOutcome)) {
            order.markFailed("FAILED", "Mô phỏng thanh toán thất bại trên Sandbox.");
            orderRepository.save(order);
            return toOrderDto(order);
        }
        if ("CANCELLED".equals(normalizedOutcome)) {
            order.markFailed("CANCELLED", "Người dùng hủy giao dịch Sandbox.");
            orderRepository.save(order);
            return toOrderDto(order);
        }
        if (!"SUCCESS".equals(normalizedOutcome)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Trạng thái xác nhận không hợp lệ (SUCCESS | FAILED | CANCELLED).");
        }

        // G6 + G7.1: Acquire PESSIMISTIC_WRITE lock via single wallet creator BEFORE checking daily PAID limit
        AiUserQuota quota = aiUsageService.ensureWalletAndLock(userId);

        // Re-read order status inside lock to prevent concurrent double-confirm
        order = orderRepository.findByOrderCode(orderCode)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn hàng thanh toán."));
        if (!"PENDING".equals(order.getStatus())) {
            return toOrderDto(order);
        }

        long paidToday = orderRepository.countByUserIdAndStatusAndPaidAtAfter(
            userId, "PAID", Instant.now().minus(24, ChronoUnit.HOURS)
        );
        if (paidToday >= maxPaidOrdersPerDay) {
            throw new ResponseStatusException(
                HttpStatus.TOO_MANY_REQUESTS,
                "Bạn đã đạt giới hạn tối đa " + maxPaidOrdersPerDay + " đơn hàng Sandbox mỗi 24 giờ."
            );
        }
        int before = quota.getCreditsRemaining();
        quota.adjustCredits(order.getCredits());
        quotaRepository.save(quota);

        String txId = UUID.randomUUID().toString();
        AiCreditTransaction ledgerTx = new AiCreditTransaction(
            txId,
            userId,
            order.getOrderCode(),
            "GRANT",
            order.getCredits(),
            before,
            quota.getCreditsRemaining(),
            "[SANDBOX] Mua " + order.getPackageName() + " (+" + order.getCredits() + " Credits, " + order.getAmountVnd() + " VND)",
            order.getOrderCode()
        );
        creditTxRepository.save(ledgerTx);

        order.markPaid(txId);
        orderRepository.save(order);

        auditLogRepository.save(new AdminAuditLog(
            userId,
            "SANDBOX_PAYMENT_CONFIRMED",
            "PAYMENT_ORDER",
            order.getOrderCode(),
            "SUCCESS",
            "Sandbox order PAID: +" + order.getCredits() + " credits (" + order.getAmountVnd() + " VND, TEST_MODE)",
            order.getOrderCode(),
            null
        ));

        return toOrderDto(order);
    }

    @Transactional(readOnly = true)
    public List<PaymentOrderDto> listUserOrders(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
            .map(this::toOrderDto)
            .toList();
    }

    @Transactional(readOnly = true)
    public AdminBillingSummaryDto adminGetBillingSummary(String statusFilter, String q) {
        List<PaymentOrder> all = orderRepository.findAllByOrderByCreatedAtDesc();
        long sandboxPaidAmount = 0L;
        long paidCount = 0L;
        long pendingCount = 0L;
        long failedCount = 0L;
        long creditsGranted = 0L;

        for (PaymentOrder o : all) {
            if ("PAID".equals(o.getStatus())) {
                paidCount++;
                sandboxPaidAmount += o.getAmountVnd();
                creditsGranted += o.getCredits();
            } else if ("PENDING".equals(o.getStatus())) {
                pendingCount++;
            } else {
                failedCount++;
            }
        }

        String sf = statusFilter == null ? "" : statusFilter.trim().toUpperCase(Locale.ROOT);
        String query = q == null ? "" : q.trim().toLowerCase(Locale.ROOT);

        List<PaymentOrderDto> filtered = all.stream()
            .filter(o -> sf.isEmpty() || "ALL".equals(sf) || sf.equalsIgnoreCase(o.getStatus()))
            .filter(o -> query.isEmpty()
                || o.getOrderCode().toLowerCase(Locale.ROOT).contains(query)
                || o.getPackageName().toLowerCase(Locale.ROOT).contains(query))
            .map(this::toOrderDto)
            .toList();

        // realRevenueVnd luôn bằng 0 cho tới khi có Payment Gateway thật xác nhận tiền thật
        return new AdminBillingSummaryDto(
            sandboxEnabled,
            0L,
            sandboxPaidAmount,
            paidCount,
            pendingCount,
            failedCount,
            creditsGranted,
            filtered
        );
    }

    @Transactional
    public CreditPackageDto adminTogglePackage(Long adminUserId, String code, boolean active) {
        CreditPackage pkg = packageRepository.findById(code.trim().toUpperCase(Locale.ROOT))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy gói Credit."));
        pkg.setActive(active);
        packageRepository.save(pkg);
        auditLogRepository.save(new AdminAuditLog(
            adminUserId,
            "CREDIT_PACKAGE_TOGGLED",
            "CREDIT_PACKAGE",
            pkg.getCode(),
            "SUCCESS",
            "active=" + active,
            pkg.getCode(),
            null
        ));
        return toPackageDto(pkg);
    }

    private void ensureSandboxEnabled() {
        if (!sandboxEnabled) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Cổng thanh toán Sandbox đang tắt trên môi trường production.");
        }
    }

    private String computeHmac(String orderCode, long amountVnd, String currency, Long userId) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(hmacSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            String payload = orderCode + "|" + amountVnd + "|" + currency + "|" + userId;
            return HexFormat.of().formatHex(mac.doFinal(payload.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException("HMAC calculation failed", e);
        }
    }

    private CreditPackageDto toPackageDto(CreditPackage p) {
        long avg = p.getCredits() > 0 ? Math.round((double) p.getPriceVnd() / p.getCredits()) : 0L;
        return new CreditPackageDto(
            p.getCode(),
            p.getName(),
            p.getCredits(),
            p.getPriceVnd(),
            avg,
            p.getDescription(),
            p.getTargetAudience(),
            p.isActive()
        );
    }

    private PaymentOrderDto toOrderDto(PaymentOrder o) {
        return new PaymentOrderDto(
            o.getId(),
            o.getOrderCode(),
            o.getUserId(),
            o.getPackageCode(),
            o.getPackageName(),
            o.getCredits(),
            o.getAmountVnd(),
            o.getCurrency(),
            o.getProvider(),
            o.getPaymentMethod(),
            o.getStatus(),
            o.isSandboxMode(),
            o.getSignatureHash(),
            o.getCreditTransactionId(),
            o.getFailureReason(),
            o.getCreatedAt(),
            o.getPaidAt()
        );
    }
}
