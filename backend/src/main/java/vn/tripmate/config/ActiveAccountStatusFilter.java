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
                SecurityContextHolder.clearContext();
                HttpSession session = request.getSession(false);
                if (session != null) {
                    session.invalidate();
                }
                response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                response.setContentType("application/json;charset=UTF-8");
                response.getWriter().write("{\"success\":false,\"code\":\"ACCOUNT_SUSPENDED\",\"message\":\"Tài khoản đã bị tạm khóa. Phiên đăng nhập đã bị thu hồi.\"}");
                return;
            }
        }
        filterChain.doFilter(request, response);
    }
}
