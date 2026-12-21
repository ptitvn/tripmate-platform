package vn.tripmate.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;

import java.io.IOException;
import java.util.Locale;

/**
 * Phase 07B Security Hardening (T095):
 * Enforces immediate session invalidation if an already-logged-in user's account
 * has been SUSPENDED or DISABLED by an Admin.
 */
@Component
public class ActiveAccountStatusFilter extends OncePerRequestFilter {
    public static final String SESSION_PWD_CHANGED_ATTR = "PWD_CHANGED_AT_MS";

    private final UserRepository userRepo;

    public ActiveAccountStatusFilter(UserRepository userRepo) {
        this.userRepo = userRepo;
    }

    @Override
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain
    ) throws ServletException, IOException {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && auth.getName() != null
            && !"anonymousUser".equalsIgnoreCase(auth.getName())) {
            UserAccount user = userRepo.findByEmail(auth.getName().trim().toLowerCase(Locale.ROOT)).orElse(null);
            if (user == null || !user.isActive()) {
                invalidateAndRespond(request, response, HttpServletResponse.SC_FORBIDDEN,
                    "ACCOUNT_SUSPENDED", "Tài khoản đã bị tạm khóa. Phiên đăng nhập đã bị thu hồi.");
                return;
            }
            // A6: Invalidate old sessions when the user's password was changed or reset
            HttpSession session = request.getSession(false);
            if (session != null && user.getPasswordChangedAt() != null) {
                Object attr = session.getAttribute(SESSION_PWD_CHANGED_ATTR);
                long userPwdMs = user.getPasswordChangedAt().toEpochMilli();
                if (attr instanceof Long sessionPwdMs && sessionPwdMs < userPwdMs) {
                    invalidateAndRespond(request, response, HttpServletResponse.SC_UNAUTHORIZED,
                        "SESSION_REVOKED", "Mật khẩu đã được thay đổi. Vui lòng đăng nhập lại.");
                    return;
                }
            }
        }
        filterChain.doFilter(request, response);
    }

    private static void invalidateAndRespond(
        HttpServletRequest request,
        HttpServletResponse response,
        int status,
        String code,
        String message
    ) throws IOException {
        SecurityContextHolder.clearContext();
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        response.setStatus(status);
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write("{\"success\":false,\"code\":\"" + code + "\",\"message\":\"" + message + "\"}");
    }
}
