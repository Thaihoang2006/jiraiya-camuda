package com.example.demo.service;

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
 * Service gửi email bất đồng bộ cho 2 sự kiện chính:
 * 1. Chào mừng người dùng đăng nhập / đăng ký lần đầu
 * 2. Thông báo khi người dùng được thêm vào một dự án mới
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

    @Async
    public void sendWelcomeEmail(String toEmail, String fullName) {
        if (!isMailConfigured() || !isValidEmail(toEmail)) {
            logger.info("Skipping welcome email to '{}': mailConfigured={}, validEmail={}",
                    toEmail, isMailConfigured(), isValidEmail(toEmail));
            return;
        }
        String displayName = (fullName != null && !fullName.trim().isEmpty()) ? fullName.trim() : toEmail.trim();
        String baseUrl = cleanBaseUrl();
        String subject = "Chào mừng bạn đến với Jiraiya";
        String html = "<div style=\"font-family:Segoe UI,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #E2E8F0;border-radius:10px;background:#FFFFFF;color:#0F172A;\">"
                + "<h2 style=\"margin:0 0 12px;color:#253B73;\">Chào mừng " + escapeHtml(displayName) + " đến với Jiraiya!</h2>"
                + "<p style=\"font-size:14px;line-height:1.6;color:#334155;\">"
                + "Tài khoản của bạn đã được kích hoạt thành công. Bạn có thể tạo dự án mới, lập chu kỳ Sprint, phân công công việc và theo dõi quy trình 5 bước ngay bây giờ."
                + "</p>"
                + "<p style=\"margin:20px 0;\">"
                + "<a href=\"" + escapeHtml(baseUrl) + "/#/dashboard\" style=\"display:inline-block;padding:10px 20px;background:#536DA8;color:#FFFFFF;text-decoration:none;border-radius:6px;font-weight:600;font-size:14px;\">Mở không gian làm việc</a>"
                + "</p>"
                + "<p style=\"font-size:12px;color:#64748B;margin:0;\">Email này được gửi tự động khi tài khoản đăng nhập lần đầu vào hệ thống Jiraiya.</p>"
                + "</div>";

        sendHtml(toEmail.trim(), subject, html);
    }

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
        String html = "<div style=\"font-family:Segoe UI,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #E2E8F0;border-radius:10px;background:#FFFFFF;color:#0F172A;\">"
                + "<h2 style=\"margin:0 0 12px;color:#253B73;\">Lời mời tham gia dự án mới</h2>"
                + "<p style=\"font-size:14px;line-height:1.6;color:#334155;\">Xin chào <strong>" + escapeHtml(displayName) + "</strong>,</p>"
                + "<p style=\"font-size:14px;line-height:1.6;color:#334155;\">"
                + "Bạn vừa được thêm vào dự án <strong>" + escapeHtml(safeProject) + "</strong> với vai trò <strong>" + escapeHtml(safeRole) + "</strong>."
                + "</p>"
                + "<p style=\"margin:20px 0;\">"
                + "<a href=\"" + escapeHtml(projectLink) + "\" style=\"display:inline-block;padding:10px 20px;background:#536DA8;color:#FFFFFF;text-decoration:none;border-radius:6px;font-weight:600;font-size:14px;\">Xem dự án ngay</a>"
                + "</p>"
                + "<p style=\"font-size:12px;color:#64748B;margin:0;\">Email thông báo tự động từ hệ thống quản lý dự án Jiraiya.</p>"
                + "</div>";

        sendHtml(toEmail.trim(), subject, html);
    }

    private void sendHtml(String to, String subject, String htmlBody) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, "UTF-8");
            helper.setFrom(fromEmail.trim());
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
