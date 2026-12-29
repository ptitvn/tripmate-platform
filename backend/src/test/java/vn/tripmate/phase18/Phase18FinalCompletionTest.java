package vn.tripmate.phase18;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.server.ResponseStatusException;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.EmailVerificationService;
import vn.tripmate.account.PasswordResetService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserDto;
import vn.tripmate.account.UserRepository;
import vn.tripmate.finance.dto.Phase06bFinanceDtos.*;
import vn.tripmate.finance.entity.TripBudget;
import vn.tripmate.finance.repository.TripBudgetRepository;
import vn.tripmate.finance.service.TripFinanceService;
import vn.tripmate.member.MemberRequest;
import vn.tripmate.trip.TripDetailDto;
import vn.tripmate.trip.TripRequest;
import vn.tripmate.trip.TripService;

import java.net.CookieManager;
import java.net.CookiePolicy;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class Phase18FinalCompletionTest {

    @LocalServerPort private int port;
    @Autowired private AccountService accountService;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordResetService passwordResetService;
    @Autowired private EmailVerificationService emailVerificationService;
    @Autowired private TripService tripService;
    @Autowired private TripFinanceService financeService;
    @Autowired private TripBudgetRepository budgetRepository;

    private String url(String path) {
        return "http://127.0.0.1:" + port + path;
    }

    private UserAccount createUser(String prefix) {
        String email = prefix + "." + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test";
        UserDto dto = accountService.register(new RegisterRequest(
            "User " + prefix, email, "StrongPass#2026!", true, "2026-12"
        ));
        return userRepository.findById(dto.id()).orElseThrow();
    }

    private HttpClient loginClient(String email, String password) throws Exception {
        CookieManager cm = new CookieManager(null, CookiePolicy.ACCEPT_ALL);
        HttpClient client = HttpClient.newBuilder().cookieHandler(cm).build();
        HttpResponse<String> csrfRes = client.send(
            HttpRequest.newBuilder(URI.create(url("/api/auth/csrf"))).GET().build(),
            HttpResponse.BodyHandlers.ofString()
        );
        String body = csrfRes.body();
        String headerName = extractJsonString(body, "headerName");
        String token = extractJsonString(body, "token");
        String form = "username=" + URLEncoder.encode(email, StandardCharsets.UTF_8)
            + "&password=" + URLEncoder.encode(password, StandardCharsets.UTF_8);
        HttpResponse<String> loginRes = client.send(
            HttpRequest.newBuilder(URI.create(url("/api/auth/login")))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .header(headerName.isBlank() ? "X-CSRF-TOKEN" : headerName, token)
                .POST(HttpRequest.BodyPublishers.ofString(form))
                .build(),
            HttpResponse.BodyHandlers.ofString()
        );
        assertEquals(200, loginRes.statusCode(), "Login should succeed: " + loginRes.body());
        return client;
    }

    private static String extractJsonString(String json, String key) {
        String needle = "\"" + key + "\":\"";
        int start = json.indexOf(needle);
        if (start < 0) return "";
        start += needle.length();
        int end = json.indexOf('"', start);
        return end > start ? json.substring(start, end) : "";
    }

    @Test
    void task01_anonymousReportsMyReturns401AndRegularUserForbiddenOnAdmin() throws Exception {
        HttpClient anon = HttpClient.newHttpClient();
        assertEquals(401, anon.send(HttpRequest.newBuilder(URI.create(url("/api/community/posts/reports/my"))).GET().build(), HttpResponse.BodyHandlers.ofString()).statusCode());
        assertEquals(401, anon.send(HttpRequest.newBuilder(URI.create(url("/api/trips"))).GET().build(), HttpResponse.BodyHandlers.ofString()).statusCode());
        assertEquals(401, anon.send(HttpRequest.newBuilder(URI.create(url("/api/admin/overview"))).GET().build(), HttpResponse.BodyHandlers.ofString()).statusCode());

        UserAccount normal = createUser("rbac");
        HttpClient userClient = loginClient(normal.getEmail(), "StrongPass#2026!");
        assertEquals(403, userClient.send(HttpRequest.newBuilder(URI.create(url("/api/admin/overview"))).GET().build(), HttpResponse.BodyHandlers.ofString()).statusCode());
        assertEquals(200, userClient.send(HttpRequest.newBuilder(URI.create(url("/api/community/posts/reports/my"))).GET().build(), HttpResponse.BodyHandlers.ofString()).statusCode());
    }

    @Test
    void task08_issuingNewPasswordResetTokenInvalidatesPreviousUnusedToken() {
        UserAccount user = createUser("reset");
        String firstToken = passwordResetService.issueTokenForUser(user.getId());
        String secondToken = passwordResetService.issueTokenForUser(user.getId());

        ResponseStatusException oldEx = assertThrows(
            ResponseStatusException.class,
            () -> passwordResetService.confirmPasswordReset(firstToken, "NewStrong#2026!")
        );
        assertEquals(HttpStatus.BAD_REQUEST, oldEx.getStatusCode());

        assertDoesNotThrow(() -> passwordResetService.confirmPasswordReset(secondToken, "NewStrong#2026!"));

        ResponseStatusException reuseEx = assertThrows(
            ResponseStatusException.class,
            () -> passwordResetService.confirmPasswordReset(secondToken, "AnotherStrong#2026!")
        );
        assertEquals(HttpStatus.BAD_REQUEST, reuseEx.getStatusCode());
    }

    @Test
    void task09_emailVerificationTokenSingleUse() {
        UserAccount user = createUser("verify");
        user.setEmailVerified(false);
        userRepository.saveAndFlush(user);

        String token = emailVerificationService.issueAndSendVerificationEmail(user);
        UserDto verified = emailVerificationService.confirmVerification(token);
        assertTrue(verified.emailVerified());

        ResponseStatusException reuseEx = assertThrows(
            ResponseStatusException.class,
            () -> emailVerificationService.confirmVerification(token)
        );
        assertEquals(HttpStatus.BAD_REQUEST, reuseEx.getStatusCode());
    }

    @Test
    void task16_deleteMemberBlockedWhenLinkedToPhase06bFinanceExpense() {
        UserAccount owner = createUser("owner");
        TripDetailDto created = tripService.getDetail(owner.getId(), tripService.create(
            owner.getId(),
            new TripRequest("Chuyến test chia tiền", "Đà Lạt", LocalDate.now().plusDays(5), LocalDate.now().plusDays(7), 5_000_000L)
        ).id());

        tripService.addMember(owner.getId(), created.id(), new MemberRequest("B"));
        TripDetailDto withBC = tripService.addMember(owner.getId(), created.id(), new MemberRequest("C"));
        Long memberA = withBC.members().get(0).id();
        Long memberB = withBC.members().get(1).id();
        Long memberC = withBC.members().get(2).id();

        TripDetailDto withUnused = tripService.addMember(owner.getId(), created.id(), new MemberRequest("D"));
        Long memberD = withUnused.members().get(3).id();

        financeService.createExpense(owner.getId(), created.id(), new ExpenseUpsertRequest(
            "Ăn tối nhóm",
            "Test 300k chia đều",
            "FOOD",
            300_000L,
            "VND",
            memberA,
            LocalDate.now(),
            "EQUAL",
            List.of(
                new SplitParticipantInput(memberA, null, null, null),
                new SplitParticipantInput(memberB, null, null, null),
                new SplitParticipantInput(memberC, null, null, null)
            ),
            null, null, null, "p18-exp-1"
        ));

        ResponseStatusException blockEx = assertThrows(
            ResponseStatusException.class,
            () -> tripService.deleteMember(owner.getId(), created.id(), memberB)
        );
        assertEquals(HttpStatus.CONFLICT, blockEx.getStatusCode());

        // Member D has no financial links — deleting must succeed
        TripDetailDto afterDeleteD = tripService.deleteMember(owner.getId(), created.id(), memberD);
        assertEquals(3, afterDeleteD.members().size());

        // Sum of net balances across A, B, C must equal 0
        TripBalancesResponse balances = financeService.getBalances(owner.getId(), created.id());
        long netSum = balances.members().stream().mapToLong(MemberFinanceBalanceDto::netBalanceVnd).sum();
        assertEquals(0L, netSum);
    }

    @Test
    void task17And18_budgetComparisonAndEdgeCaseWarnings() {
        UserAccount owner = createUser("budget");
        Long tripId = tripService.create(
            owner.getId(),
            new TripRequest("Test ngân sách", "Đà Lạt", LocalDate.now().plusDays(10), LocalDate.now().plusDays(12), 0L)
        ).id();
        Long memberA = tripService.getDetail(owner.getId(), tripId).members().get(0).id();

        // Case 1: budget 0, spent 0 -> safe 0%, no NaN/Infinity
        BudgetSummaryDto s0 = financeService.getBudgetSummary(owner.getId(), tripId);
        assertEquals(0.0, s0.budgetUsagePercent());
        assertFalse(Double.isNaN(s0.budgetUsagePercent()));
        assertFalse(Double.isInfinite(s0.budgetUsagePercent()));

        // Case 2: budget 0, spent 100k -> warning
        financeService.createExpense(owner.getId(), tripId, new ExpenseUpsertRequest(
            "Chi 1", null, "FOOD", 100_000L, "VND", memberA, LocalDate.now(), "EQUAL",
            List.of(new SplitParticipantInput(memberA, null, null, null)), null, null, null, "p18-b1"
        ));
        BudgetSummaryDto sZeroWithSpend = financeService.getBudgetSummary(owner.getId(), tripId);
        assertTrue(sZeroWithSpend.warnings().stream().anyMatch(w -> w.contains("0 VND")));

        // Case 3: budget 1M, spent 500k -> 50%, no warning
        financeService.updateBudget(owner.getId(), tripId, new TripBudgetUpdateRequest(1_000_000L, 0L, "VND"));
        financeService.createExpense(owner.getId(), tripId, new ExpenseUpsertRequest(
            "Chi 2", null, "FOOD", 400_000L, "VND", memberA, LocalDate.now(), "EQUAL",
            List.of(new SplitParticipantInput(memberA, null, null, null)), null, null, null, "p18-b2"
        ));
        BudgetSummaryDto s50 = financeService.getBudgetSummary(owner.getId(), tripId);
        assertEquals(50.0, s50.budgetUsagePercent());
        assertTrue(s50.warnings().isEmpty());

        // Case 4: budget 1M, spent 800k -> 80%, near limit warning
        financeService.createExpense(owner.getId(), tripId, new ExpenseUpsertRequest(
            "Chi 3", null, "FOOD", 300_000L, "VND", memberA, LocalDate.now(), "EQUAL",
            List.of(new SplitParticipantInput(memberA, null, null, null)), null, null, null, "p18-b3"
        ));
        BudgetSummaryDto s80 = financeService.getBudgetSummary(owner.getId(), tripId);
        assertEquals(80.0, s80.budgetUsagePercent());
        assertTrue(s80.warnings().stream().anyMatch(w -> w.contains("sắp chạm hạn mức")));

        // Case 5: budget 1M, spent 1M -> 100%, exact limit warning
        financeService.createExpense(owner.getId(), tripId, new ExpenseUpsertRequest(
            "Chi 4", null, "FOOD", 200_000L, "VND", memberA, LocalDate.now(), "EQUAL",
            List.of(new SplitParticipantInput(memberA, null, null, null)), null, null, null, "p18-b4"
        ));
        BudgetSummaryDto s100 = financeService.getBudgetSummary(owner.getId(), tripId);
        assertEquals(100.0, s100.budgetUsagePercent());
        assertTrue(s100.warnings().stream().anyMatch(w -> w.contains("100%")));

        // Case 6: budget 1M, spent 1.2M -> 120%, overbudget
        financeService.createExpense(owner.getId(), tripId, new ExpenseUpsertRequest(
            "Chi 5", null, "FOOD", 200_000L, "VND", memberA, LocalDate.now(), "EQUAL",
            List.of(new SplitParticipantInput(memberA, null, null, null)), null, null, null, "p18-b5"
        ));
        BudgetSummaryDto s120 = financeService.getBudgetSummary(owner.getId(), tripId);
        assertEquals(120.0, s120.budgetUsagePercent());
        assertTrue(s120.overbudget());
        assertEquals(200_000L, s120.overbudgetAmountVnd());

        // Task 17 exact fixture: AI baseline 4.5M, user budget 5M, actual spent 3.2M
        Long trip17 = tripService.create(
            owner.getId(),
            new TripRequest("Test AI baseline", "Đà Lạt", LocalDate.now().plusDays(15), LocalDate.now().plusDays(17), 5_000_000L)
        ).id();
        TripBudget b17 = budgetRepository.findByTripId(trip17).orElseThrow();
        budgetRepository.delete(b17);
        budgetRepository.flush();
        budgetRepository.saveAndFlush(new TripBudget(trip17, 5_000_000L, 4_500_000L, 0L, "VND"));
        Long m17 = tripService.getDetail(owner.getId(), trip17).members().get(0).id();
        financeService.createExpense(owner.getId(), trip17, new ExpenseUpsertRequest(
            "Chi thực tế", null, "ACCOMMODATION", 3_200_000L, "VND", m17, LocalDate.now(), "EQUAL",
            List.of(new SplitParticipantInput(m17, null, null, null)), null, null, null, "p18-17"
        ));
        BudgetSummaryDto s17 = financeService.getBudgetSummary(owner.getId(), trip17);
        assertEquals(4_500_000L, s17.aiBaselineBudgetVnd());
        assertEquals(5_000_000L, s17.totalBudgetVnd());
        assertEquals(3_200_000L, s17.actualExpensesVnd());
        assertEquals(1_800_000L, s17.remainingBudgetVnd());
        assertEquals(64.0, s17.budgetUsagePercent());
        assertEquals(-1_300_000L, s17.actualExpensesVnd() - s17.aiBaselineBudgetVnd());
    }
}
