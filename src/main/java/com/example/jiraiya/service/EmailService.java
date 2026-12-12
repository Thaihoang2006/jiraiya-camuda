package com.example.jiraiya.service;

import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Set;

/**
 * Service gửi email HTML bất đồng bộ với giao diện chuẩn SaaS cho 2 sự kiện:
 * 1. Chào mừng người dùng đăng nhập / đăng ký lần đầu
 * 2. Thông báo khi người dùng được thêm vào dự án mới
 */
@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    private static final Set<String> PLACEHOLDER_USERS = Set.of(
            "no-reply@example.com",
            "your-email@gmail.com"
    );

    private static final Set<String> PLACEHOLDER_PASSWORDS = Set.of(
            "disabled",
            "app_password_gmail",
            "your-gmail-app-password"
    );

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String fromEmail;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    @Value("${app.public-url:https://40-82-155-86.sslip.io}")
    private String appPublicUrl;

    /**
     * Chỉ bật gửi email khi cấu hình SMTP đầy đủ và không còn giữ giá trị mẫu (placeholder).
     */
    private boolean isMailConfigured() {
        if (mailSender == null) return false;
        if (fromEmail == null || fromEmail.trim().isEmpty()) return false;
        if (mailPassword == null || mailPassword.trim().isEmpty()) return false;
        if (PLACEHOLDER_USERS.contains(fromEmail.trim().toLowerCase())) return false;
        if (PLACEHOLDER_PASSWORDS.contains(mailPassword.trim().toLowerCase())) return false;
        return true;
    }

    private boolean isValidEmail(String email) {
        if (email == null) return false;
        String trimmed = email.trim();
        int at = trimmed.indexOf('@');
        int dot = trimmed.lastIndexOf('.');
        return at > 0 && dot > at + 1 && dot < trimmed.length() - 1 && !trimmed.contains(" ");
    }

    private String escapeHtml(String value) {
        if (value == null) return "";
        return value
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");
    }

    private String cleanBaseUrl() {
        if (appPublicUrl == null || appPublicUrl.trim().isEmpty()) {
            return "https://40-82-155-86.sslip.io";
        }
        String trimmed = appPublicUrl.trim();
        return trimmed.endsWith("/") ? trimmed.substring(0, trimmed.length() - 1) : trimmed;
    }

    private String buildEmailShell(
            String badgeText,
            String heading,
            String bodyHtml,
            String ctaLabel,
            String ctaUrl,
            String footerNote) {
        String safeBadge = escapeHtml(badgeText);
        String safeHeading = escapeHtml(heading);
        String safeCtaLabel = escapeHtml(ctaLabel);
        String safeCtaUrl = escapeHtml(ctaUrl);
        String safeFooter = escapeHtml(footerNote);

        return "<!DOCTYPE html><html><body style=\"margin:0;padding:0;background-color:#F4F7FB;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;\">"
                + "<table role=\"presentation\" width=\"100%\" cellspacing=\"0\" cellpadding=\"0\" style=\"background-color:#F4F7FB;padding:28px 14px;\">"
                + "<tr><td align=\"center\">"
                + "<table role=\"presentation\" width=\"100%\" cellspacing=\"0\" cellpadding=\"0\" style=\"max-width:580px;background-color:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;overflow:hidden;box-shadow:0 4px 16px rgba(37,59,115,0.06);\">"
                + "<tr><td style=\"background:linear-gradient(135deg,#253B73 0%,#3E5693 100%);padding:26px 32px;color:#FFFFFF;\">"
                + "<table role=\"presentation\" width=\"100%\" cellspacing=\"0\" cellpadding=\"0\"><tr>"
                + "<td style=\"font-size:24px;font-weight:800;letter-spacing:-0.4px;\"><span style=\"color:#FFFFFF;\">Jirai</span><span style=\"color:#93C5FD;\">ya</span></td>"
                + "<td align=\"right\"><span style=\"display:inline-block;padding:4px 11px;border-radius:999px;background-color:rgba(255,255,255,0.16);border:1px solid rgba(255,255,255,0.28);color:#FFFFFF;font-size:11px;font-weight:700;letter-spacing:0.4px;text-transform:uppercase;\">" + safeBadge + "</span></td>"
                + "</tr></table>"
                + "<h1 style=\"margin:16px 0 0;font-size:21px;line-height:1.35;font-weight:700;color:#FFFFFF;\">" + safeHeading + "</h1>"
                + "</td></tr>"
                + "<tr><td style=\"padding:28px 32px;color:#334155;font-size:14.5px;line-height:1.65;\">"
                + bodyHtml
                + "<table role=\"presentation\" cellspacing=\"0\" cellpadding=\"0\" style=\"margin:24px 0 18px;\"><tr>"
                + "<td style=\"border-radius:8px;background-color:#253B73;\">"
                + "<a href=\"" + safeCtaUrl + "\" target=\"_blank\" style=\"display:inline-block;padding:12px 24px;color:#FFFFFF;font-size:14px;font-weight:700;text-decoration:none;border-radius:8px;\">" + safeCtaLabel + "</a>"
                + "</td></tr></table>"
                + "<p style=\"margin:0;font-size:12px;color:#64748B;line-height:1.5;\">Nếu nút phía trên không hoạt động, bạn có thể mở trực tiếp liên kết sau:<br>"
                + "<a href=\"" + safeCtaUrl + "\" style=\"color:#536DA8;word-break:break-all;\">" + safeCtaUrl + "</a></p>"
                + "</td></tr>"
                + "<tr><td style=\"background-color:#F8FAFC;border-top:1px solid #E2E8F0;padding:18px 32px;font-size:12px;color:#64748B;line-height:1.5;\">"
                + "<div style=\"margin-bottom:4px;\">" + safeFooter + "</div>"
                + "<div style=\"color:#94A3B8;\">© 2026 Jiraiya · Nền tảng Quản lý Dự án Agile &amp; Quy trình 5 bước</div>"
                + "</td></tr>"
                + "</table>"
                + "</td></tr></table></body></html>";
    }

    /**
     * Gửi bất đồng bộ email chào mừng khi tài khoản đăng ký mới hoặc đăng nhập Google lần đầu.
     */
    @Async
    public void sendWelcomeEmail(String toEmail, String fullName) {
        if (!isMailConfigured() || !isValidEmail(toEmail)) {
            logger.info("Skipping welcome email to '{}': mailConfigured={}, validEmail={}",
                    toEmail, isMailConfigured(), isValidEmail(toEmail));
            return;
        }
        String displayName = (fullName != null && !fullName.trim().isEmpty()) ? fullName.trim() : toEmail.trim();
        String dashboardUrl = cleanBaseUrl() + "/#/dashboard";
        String subject = "Chào mừng " + displayName + " đến với Jiraiya!";

        String bodyHtml = "<p style=\"margin:0 0 14px;\">Xin chào <strong style=\"color:#0F172A;\">" + escapeHtml(displayName) + "</strong>,</p>"
                + "<p style=\"margin:0 0 18px;\">Tài khoản Jiraiya của bạn đã được kích hoạt thành công. Không gian làm việc mới đã sẵn sàng để bạn tổ chức dự án nhóm và kiểm soát tiến độ từng bước.</p>"
                + "<div style=\"background-color:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:16px 18px;margin-bottom:8px;\">"
                + "<div style=\"font-size:12px;font-weight:700;color:#253B73;text-transform:uppercase;letter-spacing:0.4px;margin-bottom:10px;\">3 bước bắt đầu nhanh</div>"
                + "<table role=\"presentation\" width=\"100%\" cellspacing=\"0\" cellpadding=\"0\" style=\"font-size:13.5px;color:#334155;\">"
                + "<tr><td style=\"padding:4px 0;\"><strong style=\"color:#536DA8;\">1.</strong> Tạo môn học và dự án đầu tiên của bạn.</td></tr>"
                + "<tr><td style=\"padding:4px 0;\"><strong style=\"color:#536DA8;\">2.</strong> Lập Sprint và theo dõi công việc qua quy trình 5 bước tuần tự.</td></tr>"
                + "<tr><td style=\"padding:4px 0;\"><strong style=\"color:#536DA8;\">3.</strong> Mời thành viên vào nhóm và liên kết kho mã nguồn Git.</td></tr>"
                + "</table></div>";

        String html = buildEmailShell(
                "Tài khoản mới",
                "Chào mừng bạn đến với Jiraiya",
                bodyHtml,
                "Mở không gian làm việc",
                dashboardUrl,
                "Email này được gửi tự động một lần duy nhất khi tài khoản đăng nhập lần đầu vào hệ thống."
        );

        sendHtml(toEmail.trim(), subject, html);
    }

    /**
     * Gửi bất đồng bộ email thông báo khi thành viên được mời/thêm vào dự án kèm liên kết truy cập nhanh.
     */
    @Async
    public void sendProjectInviteEmail(String toEmail, String fullName, String projectName, String roleLabel, String projectId) {
        if (!isMailConfigured() || !isValidEmail(toEmail)) {
            logger.info("Skipping project invite email to '{}': mailConfigured={}, validEmail={}",
                    toEmail, isMailConfigured(), isValidEmail(toEmail));
            return;
        }
        String displayName = (fullName != null && !fullName.trim().isEmpty()) ? fullName.trim() : toEmail.trim();
        String safeProject = (projectName != null && !projectName.trim().isEmpty()) ? projectName.trim() : projectId;
        String safeRole = (roleLabel != null && !roleLabel.trim().isEmpty()) ? roleLabel.trim() : "Thành viên";
        String projectLink = cleanBaseUrl() + "/#/project-detail?id="
                + URLEncoder.encode(projectId != null ? projectId : "", StandardCharsets.UTF_8);

        String subject = "Bạn vừa được thêm vào dự án \"" + safeProject + "\" trên Jiraiya";
        String bodyHtml = "<p style=\"margin:0 0 14px;\">Xin chào <strong style=\"color:#0F172A;\">" + escapeHtml(displayName) + "</strong>,</p>"
                + "<p style=\"margin:0 0 18px;\">Bạn vừa được mời tham gia vào một dự án trên hệ thống quản lý công việc <strong>Jiraiya</strong>. Dưới đây là thông tin tham gia của bạn:</p>"
                + "<div style=\"background-color:#F8FAFC;border:1px solid #E2E8F0;border-left:4px solid #536DA8;border-radius:8px;padding:16px 18px;margin-bottom:8px;\">"
                + "<table role=\"presentation\" width=\"100%\" cellspacing=\"0\" cellpadding=\"0\" style=\"font-size:13.5px;color:#334155;\">"
                + "<tr><td style=\"padding:5px 0;width:135px;color:#64748B;\">Dự án:</td><td style=\"padding:5px 0;font-weight:700;color:#0F172A;\">" + escapeHtml(safeProject) + "</td></tr>"
                + "<tr><td style=\"padding:5px 0;color:#64748B;\">Vai trò:</td><td style=\"padding:5px 0;\"><span style=\"display:inline-block;padding:2px 10px;border-radius:999px;background-color:#E0E7FF;color:#253B73;font-size:12px;font-weight:700;\">" + escapeHtml(safeRole) + "</span></td></tr>"
                + "<tr><td style=\"padding:5px 0;color:#64748B;\">Tài khoản nhận:</td><td style=\"padding:5px 0;color:#334155;\">" + escapeHtml(toEmail.trim()) + "</td></tr>"
                + "</table></div>";

        String html = buildEmailShell(
                "Lời mời dự án",
                "Bạn đã được thêm vào dự án mới",
                bodyHtml,
                "Truy cập dự án ngay",
                projectLink,
                "Email thông báo tự động khi bạn được Trưởng nhóm phân công vào dự án trên Jiraiya."
        );

        sendHtml(toEmail.trim(), subject, html);
    }

    private void sendHtml(String to, String subject, String htmlBody) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, "UTF-8");
            helper.setFrom(fromEmail.trim(), "Jiraiya Platform");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            mailSender.send(message);
            logger.info("Sent email '{}' to {}", subject, to);
        } catch (Exception ex) {
            logger.warn("Failed to send email '{}' to {}: {}", subject, to, ex.getMessage());
        }
    }
}
