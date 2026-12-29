package vn.tripmate.account;

import jakarta.annotation.PostConstruct;
import jakarta.mail.internet.MimeMessage;
import java.util.Arrays;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

/**
 * A4 Shared Email Delivery Service:
 * - Sends Vietnamese multipart (plain text + HTML) emails without leaking sensitive data.
 * - In dev/test profiles: logs action links at DEBUG level ONLY when SMTP is not configured.
 * - In prod profile: NEVER logs action links; logs a clear startup warning if SMTP is missing.
 */
@Service
public class MailDeliveryService {
    private static final Logger log = LoggerFactory.getLogger(MailDeliveryService.class);

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final Environment environment;
    private final boolean mailEnabled;
    private final boolean debugTokenLogEnabled;
    private final String mailFrom;
    private final String frontendUrl;

    public MailDeliveryService(
        ObjectProvider<JavaMailSender> mailSenderProvider,
        Environment environment,
        @Value("${tripmate.mail.enabled:false}") boolean mailEnabled,
        @Value("${AUTH_DEBUG_TOKEN_LOG_ENABLED:false}") boolean debugTokenLogEnabled,
        @Value("${tripmate.mail.from:no-reply@tripmate.vn}") String mailFrom,
        @Value("${tripmate.frontend.url:http://localhost:3000}") String frontendUrl
    ) {
        this.mailSenderProvider = mailSenderProvider;
        this.environment = environment;
        this.mailEnabled = mailEnabled;
        this.debugTokenLogEnabled = debugTokenLogEnabled;
        this.mailFrom = mailFrom;
        this.frontendUrl = frontendUrl;
    }

    @PostConstruct
    void warnIfProdMailMissing() {
        if (isProdProfile() && !isConfigured()) {
            log.warn("SMTP is NOT configured in prod profile (MAIL_ENABLED=false or missing JavaMailSender). Password reset and email verification emails will NOT be sent.");
        }
    }

    public boolean isConfigured() {
        return mailEnabled && mailSenderProvider.getIfAvailable() != null;
    }

    public boolean isProdProfile() {
        return Arrays.stream(environment.getActiveProfiles()).anyMatch(p -> "prod".equalsIgnoreCase(p));
    }

    public boolean isPostgresProfile() {
        return Arrays.stream(environment.getActiveProfiles()).anyMatch(p -> "postgres".equalsIgnoreCase(p));
    }

    public boolean isDevOrTestProfile() {
        if (isProdProfile()) return false;
        return Arrays.stream(environment.getActiveProfiles())
            .anyMatch(p -> "dev".equalsIgnoreCase(p) || "test".equalsIgnoreCase(p));
    }

    public String buildFrontendLink(String pathAndQuery) {
        String base = frontendUrl.endsWith("/") ? frontendUrl.substring(0, frontendUrl.length() - 1) : frontendUrl;
        return base + (pathAndQuery.startsWith("/") ? pathAndQuery : "/" + pathAndQuery);
    }

    public void sendActionEmail(String toEmail, String subject, String heading, String bodyText, String ctaLabel, String actionUrl, String footerNote) {
        if (!isConfigured()) {
            if (debugTokenLogEnabled && isDevOrTestProfile() && !isProdProfile()) {
                log.debug("[DEV/TEST MAIL FALLBACK] {} | actionUrl={}", subject, actionUrl);
            }
            return;
        }
        JavaMailSender sender = mailSenderProvider.getIfAvailable();
        if (sender == null) return;

        String plain = heading + "\n\n" + bodyText + "\n\n" + ctaLabel + ": " + actionUrl + "\n\n" + footerNote;
        String html = """
            <!doctype html>
            <html lang="vi">
            <body style="font-family:Arial,sans-serif;background:#F8F7F3;margin:0;padding:24px;color:#142D29;">
              <div style="max-width:520px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:16px;padding:28px;">
                <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#087F73;font-weight:bold;">TripMate AI</p>
                <h1 style="margin:0 0 12px;font-size:20px;color:#103D35;">%s</h1>
                <p style="margin:0 0 20px;font-size:14px;line-height:1.6;">%s</p>
                <a href="%s" style="display:inline-block;background:#103D35;color:#FFFFFF;text-decoration:none;padding:12px 22px;border-radius:10px;font-size:14px;font-weight:bold;">%s</a>
                <p style="margin:20px 0 0;font-size:12px;color:#64748B;line-height:1.5;">%s</p>
              </div>
            </body>
            </html>
            """.formatted(escapeHtml(heading), escapeHtml(bodyText), escapeHtml(actionUrl), escapeHtml(ctaLabel), escapeHtml(footerNote));

        try {
            MimeMessage mime = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mime, true, "UTF-8");
            helper.setFrom(mailFrom);
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(plain, html);
            sender.send(mime);
        } catch (Exception ex) {
            // Fallback to plain text if MIME fails
            try {
                SimpleMailMessage msg = new SimpleMailMessage();
                msg.setFrom(mailFrom);
                msg.setTo(toEmail);
                msg.setSubject(subject);
                msg.setText(plain);
                sender.send(msg);
            } catch (Exception ignored) {
                log.warn("Failed delivering transactional email: {}", ex.getClass().getSimpleName());
            }
        }
    }

    private static String escapeHtml(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace("\"", "&quot;")
            .replace("'", "&#39;");
    }
}
