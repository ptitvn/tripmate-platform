package vn.tripmate.ai.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import vn.tripmate.utilities.service.DomainNotificationEvent;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.transaction.support.TransactionTemplate;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.ai.config.AiProperties;
import vn.tripmate.ai.dto.AiQuotaStatusDto;
import vn.tripmate.ai.dto.Phase05AiDtos.*;
import vn.tripmate.ai.entity.AiCreditTransaction;
import vn.tripmate.ai.entity.AiUsageLog;
import vn.tripmate.ai.entity.AiUserQuota;
import vn.tripmate.ai.repository.AiCreditTransactionRepository;
import vn.tripmate.ai.repository.AiItineraryProposalRepository;
import vn.tripmate.ai.repository.AiItineraryRepository;
import vn.tripmate.ai.repository.AiOptionGenerationRepository;
import vn.tripmate.ai.repository.AiUsageLogRepository;
import vn.tripmate.ai.repository.AiUserQuotaRepository;
import vn.tripmate.exception.BusinessException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class AiUsageService {
    public static final int GENERATION_CREDIT_COST = 1;
    public static final int DETAILED_ITINERARY_CREDIT_COST = 2;
    public static final int CUSTOMIZATION_AI_CREDIT_COST = 1;
    private static final List<String> COUNTED_STATUSES = List.of("PENDING", "SUCCEEDED", "APPLIED");

    private final AiUserQuotaRepository quotaRepo;
    private final AiOptionGenerationRepository generationRepo;
    private final AiItineraryRepository itineraryRepo;
    private final AiItineraryProposalRepository proposalRepo;
    private final AiCreditTransactionRepository txRepo;
    private final AiUsageLogRepository usageLogRepo;
    private final AiProperties props;
    private final UserRepository userRepo;
    private final boolean requireEmailVerification;
    private final boolean mailEnabled;
    private final TransactionTemplate requiresNewTx;

    @Autowired(required = false)
    private ApplicationEventPublisher eventPublisher;

    private void emitNotif(DomainNotificationEvent ev) {
        if (eventPublisher != null) eventPublisher.publishEvent(ev);
    }

    public AiUsageService(
        AiUserQuotaRepository quotaRepo,
        AiOptionGenerationRepository generationRepo,
        AiItineraryRepository itineraryRepo,
        AiItineraryProposalRepository proposalRepo,
        AiCreditTransactionRepository txRepo,
        AiUsageLogRepository usageLogRepo,
        AiProperties props,
        UserRepository userRepo,
        PlatformTransactionManager txManager,
        @Value("${tripmate.auth.require-email-verification:true}") boolean requireEmailVerification,
        @Value("${tripmate.mail.enabled:false}") boolean mailEnabled
    ) {
        this.quotaRepo = quotaRepo;
        this.generationRepo = generationRepo;
        this.itineraryRepo = itineraryRepo;
        this.proposalRepo = proposalRepo;
        this.txRepo = txRepo;
        this.usageLogRepo = usageLogRepo;
        this.props = props;
        this.userRepo = userRepo;
        this.requireEmailVerification = requireEmailVerification;
        this.mailEnabled = mailEnabled;
        this.requiresNewTx = new TransactionTemplate(txManager);
        this.requiresNewTx.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
    }

    private boolean isEmailVerifiedOrExempt(Long userId) {
        if (!requireEmailVerification) return true;
        return userRepo.findById(userId).map(UserAccount::isEmailVerified).orElse(false);
    }

    public void assertEmailVerifiedForAi(Long userId) {
        if (!isEmailVerifiedOrExempt(userId)) {
            String message = mailEnabled
                ? "Vui lòng xác minh địa chỉ email trước khi nhận và sử dụng AI Credits miễn phí."
                : "Hệ thống chưa gửi được email xác minh (SMTP chưa bật). Vui lòng dùng đăng nhập Google hoặc liên hệ quản trị viên.";
            throw new BusinessException(
                HttpStatus.FORBIDDEN,
                "EMAIL_NOT_VERIFIED",
                message
            );
        }
    }

    @Transactional
    public AiQuotaStatusDto getQuotaStatus(Long userId) {
        if (!isEmailVerifiedOrExempt(userId) && quotaRepo.findById(userId).isEmpty()) {
            return new AiQuotaStatusDto(0, 0, 0, props.getDailyRequestLimit(), GENERATION_CREDIT_COST);
        }
        AiUserQuota quota = getOrCreateQuota(userId);
        Instant since = Instant.now().minus(24, ChronoUnit.HOURS);
        int dailyUsed = (int) (
            generationRepo.countByUserIdAndCreatedAtAfterAndStatusIn(userId, since, COUNTED_STATUSES)
            + itineraryRepo.countByUserIdAndCreatedAtAfterAndStatusIn(userId, since, COUNTED_STATUSES)
            + proposalRepo.countByUserIdAndCreatedAtAfterAndStatusIn(userId, since, COUNTED_STATUSES)
        );
        return new AiQuotaStatusDto(
            quota.getCreditsRemaining(),
            quota.getTotalCreditsUsed(),
            dailyUsed,
            props.getDailyRequestLimit(),
            GENERATION_CREDIT_COST
        );
    }

    public record AtomicReservation(String referenceId, int creditsRemaining) {}

    /**
     * Nguyên tử hóa G1 + G2 trong 1 transaction REQUIRES_NEW duy nhất:
     * 1) Khóa PESSIMISTIC_WRITE ví người dùng TRƯỚC (chặn tuyệt đối đua hạn mức ngày & trùng idempotencyKey).
     * 2) Kiểm tra hạn mức toàn hệ thống & cá nhân (đếm cả PENDING).
     * 3) Kiểm tra đủ credit.
     * 4) Chạy recordCreator để ghi/reset bản ghi PENDING (nếu ném BusinessException như 409 AI_REQUEST_IN_PROGRESS -> rollback, 0 credit bị trừ!).
     * 5) Trừ credit và ghi dòng sổ cái CONSUME kèm referenceId của bản ghi PENDING.
     * Nhờ đó: KHÔNG BAO GIỜ trừ credit mà thiếu bản ghi PENDING, và KHÔNG BAO GIỜ vượt hạn mức ngày khi gọi song song!
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public AtomicReservation reserveCreditWithRecord(
        Long userId,
        int creditCost,
        java.util.function.Supplier<String> pendingRecordCreator
    ) {
        assertEmailVerifiedForAi(userId);
        if (!props.isEnabled()) {
            throw new BusinessException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "AI_EMERGENCY_DISABLED",
                "Tính năng AI đang tạm dừng bảo trì bởi quản trị viên. Bạn vẫn có thể xem và chỉnh sửa các lịch trình đã lưu (0 Credit bị trừ)."
            );
        }
        int cost = Math.max(1, creditCost);

        AiUserQuota quota = lockOrCreateQuotaInCurrentTx(userId);

        // Create/reset/check PENDING record while holding the user quota lock BEFORE checking/charging
        // Only runs after lock is acquired, so duplicate idemKey checks are strictly serialized!
        // Note: check daily limit BEFORE creating the new PENDING row so the new row isn't self-counted.
        Instant since = Instant.now().minus(24, ChronoUnit.HOURS);

        long globalToday = generationRepo.countByCreatedAtAfterAndStatusIn(since, COUNTED_STATUSES)
            + itineraryRepo.countByCreatedAtAfterAndStatusIn(since, COUNTED_STATUSES)
            + proposalRepo.countByCreatedAtAfterAndStatusIn(since, COUNTED_STATUSES);
        if (globalToday >= props.getGlobalDailyLimit()) {
            throw new BusinessException(
                HttpStatus.TOO_MANY_REQUESTS,
                "AI_GLOBAL_LIMIT_EXCEEDED",
                "Hệ thống tạm đạt giới hạn lượt gọi AI trong ngày. Vui lòng quay lại vào ngày mai."
            );
        }

        long userToday = generationRepo.countByUserIdAndCreatedAtAfterAndStatusIn(userId, since, COUNTED_STATUSES)
            + itineraryRepo.countByUserIdAndCreatedAtAfterAndStatusIn(userId, since, COUNTED_STATUSES)
            + proposalRepo.countByUserIdAndCreatedAtAfterAndStatusIn(userId, since, COUNTED_STATUSES);
        if (userToday >= props.getDailyRequestLimit()) {
            throw new BusinessException(
                HttpStatus.TOO_MANY_REQUESTS,
                "AI_DAILY_LIMIT_EXCEEDED",
                "Bạn đã đạt giới hạn " + props.getDailyRequestLimit() + " lượt gọi AI trong 24 giờ qua."
            );
        }

        if (quota.getCreditsRemaining() < cost) {
            throw new BusinessException(
                HttpStatus.PAYMENT_REQUIRED,
                "AI_INSUFFICIENT_CREDITS",
                "Không đủ AI Credits (cần " + cost + " Credit, hiện còn " + quota.getCreditsRemaining() + " Credit). Hãy xem lại các lịch trình đã lưu."
            );
        }

        // Persist PENDING record in the SAME transaction as credit deduction;
        // if pendingRecordCreator throws (e.g. 409 AI_REQUEST_IN_PROGRESS), nothing is charged!
        String referenceId = pendingRecordCreator.get();
        String normalizedRef = (referenceId != null && !referenceId.isBlank()) ? referenceId.strip() : null;

        int before = quota.getCreditsRemaining();
        quota.charge(cost);
        quotaRepo.saveAndFlush(quota);
        txRepo.save(new AiCreditTransaction(
            UUID.randomUUID().toString(), userId, normalizedRef, "CONSUME", -cost,
            before, quota.getCreditsRemaining(),
            "Sử dụng " + cost + " AI Credit cho tác vụ AI", normalizedRef
        ));
        int remaining = quota.getCreditsRemaining();
        emitLowCreditNotifications(userId, remaining);
        return new AtomicReservation(normalizedRef, remaining);
    }

    private void emitLowCreditNotifications(Long userId, int remaining) {
        if (remaining == 0) {
            emitNotif(new DomainNotificationEvent(
                userId, null, "OUT_OF_AI_CREDITS", "AI", "HIGH",
                "Bạn đã hết AI Credit",
                "Số dư AI Credit hiện tại là 0. Bạn vẫn có thể xem lại các lịch trình đã lưu hoặc chỉnh sửa thủ công.",
                "AI_QUOTA", String.valueOf(userId), "/app/billing/credits",
                "OUT_CR:" + userId + ":" + java.time.LocalDate.now(), null
            ));
        } else if (remaining <= 2) {
            emitNotif(new DomainNotificationEvent(
                userId, null, "LOW_AI_CREDITS", "AI", "NORMAL",
                "Số dư AI Credit thấp",
                "Bạn chỉ còn " + remaining + " AI Credit.",
                "AI_QUOTA", String.valueOf(userId), "/app/billing/credits",
                "LOW_CR:" + userId + ":" + java.time.LocalDate.now(), null
            ));
        }
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public int reserveCreditOrThrow(Long userId) {
        return reserveCreditOrThrow(userId, GENERATION_CREDIT_COST, null);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public int reserveCreditOrThrow(Long userId, int creditCost) {
        return reserveCreditOrThrow(userId, creditCost, null);
    }

    /**
     * Khóa PESSIMISTIC_WRITE ví người dùng TRƯỚC khi đếm hạn mức ngày và trừ creditCost
     * (chống đua khi gọi song song — G2 — và gắn referenceId để hoàn credit idempotent — G1.3).
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public int reserveCreditOrThrow(Long userId, int creditCost, String referenceId) {
        assertEmailVerifiedForAi(userId);
        if (!props.isEnabled()) {
            throw new BusinessException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "AI_EMERGENCY_DISABLED",
                "Tính năng AI đang tạm dừng bảo trì bởi quản trị viên. Bạn vẫn có thể xem và chỉnh sửa các lịch trình đã lưu (0 Credit bị trừ)."
            );
        }
        int cost = Math.max(1, creditCost);

        // Lock user wallet FIRST so parallel calls from the same user strictly serialize daily-limit checks (G2)
        AiUserQuota quota = lockOrCreateQuotaInCurrentTx(userId);

        Instant since = Instant.now().minus(24, ChronoUnit.HOURS);

        long globalToday = generationRepo.countByCreatedAtAfterAndStatusIn(since, COUNTED_STATUSES)
            + itineraryRepo.countByCreatedAtAfterAndStatusIn(since, COUNTED_STATUSES)
            + proposalRepo.countByCreatedAtAfterAndStatusIn(since, COUNTED_STATUSES);
        if (globalToday >= props.getGlobalDailyLimit()) {
            throw new BusinessException(
                HttpStatus.TOO_MANY_REQUESTS,
                "AI_GLOBAL_LIMIT_EXCEEDED",
                "Hệ thống tạm đạt giới hạn lượt gọi AI trong ngày. Vui lòng quay lại vào ngày mai."
            );
        }

        long userToday = generationRepo.countByUserIdAndCreatedAtAfterAndStatusIn(userId, since, COUNTED_STATUSES)
            + itineraryRepo.countByUserIdAndCreatedAtAfterAndStatusIn(userId, since, COUNTED_STATUSES)
            + proposalRepo.countByUserIdAndCreatedAtAfterAndStatusIn(userId, since, COUNTED_STATUSES);
        if (userToday >= props.getDailyRequestLimit()) {
            throw new BusinessException(
                HttpStatus.TOO_MANY_REQUESTS,
                "AI_DAILY_LIMIT_EXCEEDED",
                "Bạn đã đạt giới hạn " + props.getDailyRequestLimit() + " lượt gọi AI trong 24 giờ qua."
            );
        }

        if (quota.getCreditsRemaining() < cost) {
            throw new BusinessException(
                HttpStatus.PAYMENT_REQUIRED,
                "AI_INSUFFICIENT_CREDITS",
                "Không đủ AI Credits (cần " + cost + " Credit, hiện còn " + quota.getCreditsRemaining() + " Credit). Hãy xem lại các lịch trình đã lưu."
            );
        }

        String normalizedRef = (referenceId != null && !referenceId.isBlank()) ? referenceId.strip() : null;
        int before = quota.getCreditsRemaining();
        quota.charge(cost);
        quotaRepo.saveAndFlush(quota);
        txRepo.save(new AiCreditTransaction(
            UUID.randomUUID().toString(), userId, normalizedRef, "CONSUME", -cost,
            before, quota.getCreditsRemaining(),
            "Sử dụng " + cost + " AI Credit cho tác vụ AI", normalizedRef
        ));
        int remaining = quota.getCreditsRemaining();
        if (remaining == 0) {
            emitNotif(new DomainNotificationEvent(
                userId, null, "OUT_OF_AI_CREDITS", "AI", "HIGH",
                "Bạn đã hết AI Credit",
                "Số dư AI Credit hiện tại là 0. Bạn vẫn có thể xem lại các lịch trình đã lưu hoặc chỉnh sửa thủ công.",
                "AI_QUOTA", String.valueOf(userId), "/app/billing/credits",
                "OUT_CR:" + userId + ":" + java.time.LocalDate.now(), null
            ));
        } else if (remaining <= 2) {
            emitNotif(new DomainNotificationEvent(
                userId, null, "LOW_AI_CREDITS", "AI", "NORMAL",
                "Số dư AI Credit thấp",
                "Bạn chỉ còn " + remaining + " AI Credit.",
                "AI_QUOTA", String.valueOf(userId), "/app/billing/credits",
                "LOW_CR:" + userId + ":" + java.time.LocalDate.now(), null
            ));
        }
        return remaining;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void refundCredit(Long userId) {
        refundCredit(userId, GENERATION_CREDIT_COST, null);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void refundCredit(Long userId, int creditCost) {
        refundCredit(userId, creditCost, null);
    }

    /**
     * Hoàn lại credit idempotent theo referenceId (không hoàn 2 lần cho cùng một lần trừ — G1.3).
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void refundCredit(Long userId, int creditCost, String referenceId) {
        int cost = Math.max(1, creditCost);
        String normalizedRef = (referenceId != null && !referenceId.isBlank()) ? referenceId.strip() : null;
        quotaRepo.findByUserIdForUpdate(userId).ifPresent(quota -> {
            if (normalizedRef != null
                && txRepo.existsByUserIdAndTransactionTypeAndReferenceId(userId, "REFUND", normalizedRef)) {
                return;
            }
            int before = quota.getCreditsRemaining();
            quota.refund(cost);
            quotaRepo.saveAndFlush(quota);
            txRepo.save(new AiCreditTransaction(
                UUID.randomUUID().toString(), userId, normalizedRef, "REFUND", cost,
                before, quota.getCreditsRemaining(),
                "Hoàn lại " + cost + " AI Credit do nhà cung cấp AI lỗi", normalizedRef
            ));
            emitNotif(new DomainNotificationEvent(
                userId, null, "CREDIT_REFUNDED", "AI", "NORMAL",
                "Đã hoàn " + cost + " AI Credit",
                "Bạn đã được hoàn " + cost + " AI Credit do quá trình tạo lịch trình không thành công.",
                "AI_QUOTA", String.valueOf(userId), "/app/billing/credits",
                normalizedRef != null ? "REF_CR:" + normalizedRef : null, null
            ));
        });
    }

    /**
     * Nguồn duy nhất để đảm bảo ví AI Credit tồn tại và cấp mặc định đúng 1 lần (G6).
     * Gọi an toàn từ cả AiUsageService và PaymentSandboxService.
     */
    @Transactional(propagation = Propagation.REQUIRED)
    public AiUserQuota ensureWalletAndLock(Long userId) {
        return lockOrCreateQuotaInCurrentTx(userId);
    }

    private AiUserQuota lockOrCreateQuotaInCurrentTx(Long userId) {
        Optional<AiUserQuota> locked = quotaRepo.findByUserIdForUpdate(userId);
        if (locked.isPresent()) {
            return locked.get();
        }
        getOrCreateQuota(userId);
        return quotaRepo.findByUserIdForUpdate(userId)
            .orElseGet(() -> createWalletWithGrant(userId));
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void recordUsageLog(
        Long userId,
        String requestId,
        String operationType,
        String provider,
        String model,
        String promptVersion,
        Integer inputTokens,
        Integer outputTokens,
        Long durationMs,
        String status,
        String errorCategory,
        int creditConsumed
    ) {
        BigDecimal estCost = estimateModelCostUsd(model, inputTokens, outputTokens);
        usageLogRepo.save(new AiUsageLog(
            UUID.randomUUID().toString(), userId, requestId, operationType,
            provider != null ? provider : props.getProvider(),
            model != null ? model : props.getModel(),
            promptVersion, inputTokens, outputTokens, null, estCost,
            durationMs, status, errorCategory, creditConsumed
        ));
    }

    @Transactional
    public CreditWalletDto getWallet(Long userId) {
        if (!isEmailVerifiedOrExempt(userId) && quotaRepo.findById(userId).isEmpty()) {
            return new CreditWalletDto(userId, "FREE_UNVERIFIED", 0, 0, 0, 0, props.getDailyRequestLimit(), 0L, Instant.now());
        }
        AiUserQuota quota = getOrCreateQuota(userId);
        Instant since = Instant.now().minus(24, ChronoUnit.HOURS);
        int dailyUsed = (int) (
            generationRepo.countByUserIdAndCreatedAtAfterAndStatusIn(userId, since, COUNTED_STATUSES)
            + itineraryRepo.countByUserIdAndCreatedAtAfterAndStatusIn(userId, since, COUNTED_STATUSES)
            + proposalRepo.countByUserIdAndCreatedAtAfterAndStatusIn(userId, since, COUNTED_STATUSES)
        );
        return new CreditWalletDto(
            userId, quota.getPlanCode(), quota.getCreditsRemaining(), quota.getReservedCredits(),
            quota.getTotalCreditsUsed(), dailyUsed, props.getDailyRequestLimit(),
            quota.getVersionNumber(), quota.getUpdatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<CreditTransactionDto> listTransactions(Long userId) {
        return txRepo.findTop50ByUserIdOrderByCreatedAtDesc(userId).stream()
            .map(tx -> new CreditTransactionDto(
                tx.getId(), tx.getTransactionType(), tx.getAmount(),
                tx.getBalanceBefore(), tx.getBalanceAfter(),
                tx.getDescription(), tx.getReferenceId(), tx.getCreatedAt()
            ))
            .toList();
    }

    public CreditPolicyDto getCreditPolicy() {
        return new CreditPolicyDto(
            GENERATION_CREDIT_COST,
            DETAILED_ITINERARY_CREDIT_COST,
            CUSTOMIZATION_AI_CREDIT_COST,
            CUSTOMIZATION_AI_CREDIT_COST,
            CUSTOMIZATION_AI_CREDIT_COST,
            0, 0, 0, 0, 0,
            "Mức AI Credit hiện tại là cấu hình thử nghiệm MVP (chưa phải giá bán thương mại chính thức)."
        );
    }

    /**
     * Ước tính chi phí tham khảo theo bảng giá công khai của từng model (trả null nếu chưa rõ giá model).
     * Không khẳng định đây là hóa đơn chính thức từ Provider.
     */
    public static BigDecimal estimateModelCostUsd(String model, Integer inputTokens, Integer outputTokens) {
        if (model == null || (inputTokens == null && outputTokens == null)) return null;
        String m = model.toLowerCase();
        // Public reference rates per 1M tokens (USD) for gemini-2.5-flash / gemini-2.0-flash
        BigDecimal inRate;
        BigDecimal outRate;
        if (m.contains("gemini-3.5-flash-lite")) {
            inRate = new BigDecimal("0.10");
            outRate = new BigDecimal("0.40");
        } else if (m.contains("gemini-3.5-flash") || m.contains("gemini-2.5-flash") || m.contains("gemini-2.0-flash")) {
            inRate = new BigDecimal("0.15");
            outRate = new BigDecimal("0.60");
        } else if (m.contains("gpt-4o-mini")) {
            inRate = new BigDecimal("0.15");
            outRate = new BigDecimal("0.60");
        } else {
            return null;
        }
        BigDecimal million = new BigDecimal("1000000");
        BigDecimal inCost = BigDecimal.valueOf(inputTokens != null ? inputTokens : 0).multiply(inRate).divide(million, 6, RoundingMode.HALF_UP);
        BigDecimal outCost = BigDecimal.valueOf(outputTokens != null ? outputTokens : 0).multiply(outRate).divide(million, 6, RoundingMode.HALF_UP);
        return inCost.add(outCost);
    }

    private AiUserQuota getOrCreateQuota(Long userId) {
        Optional<AiUserQuota> existing = quotaRepo.findById(userId);
        if (existing.isPresent()) {
            return existing.get();
        }
        try {
            return requiresNewTx.execute(status ->
                quotaRepo.findById(userId).orElseGet(() -> createWalletWithGrant(userId))
            );
        } catch (DataIntegrityViolationException race) {
            Optional<AiUserQuota> afterRace = quotaRepo.findById(userId);
            if (afterRace.isPresent()) {
                return afterRace.get();
            }
            if (!TransactionSynchronizationManager.isCurrentTransactionReadOnly()) {
                return createWalletWithGrant(userId);
            }
            throw race;
        }
    }

    private AiUserQuota createWalletWithGrant(Long userId) {
        int grant = props.getDefaultCredits();
        AiUserQuota created = quotaRepo.saveAndFlush(new AiUserQuota(userId, grant));
        txRepo.save(new AiCreditTransaction(
            UUID.randomUUID().toString(), userId, null, "GRANT", grant,
            0, grant, "Cấp " + grant + " AI Credits dùng thử gói FREE (1 lần duy nhất)", "FREE_TRIAL"
        ));
        return created;
    }
}
