package com.example.demo.config;

import com.example.demo.service.CustomUserDetailsService;
import com.example.demo.service.EmailService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

/**
 * Xử lý sau khi người dùng đăng nhập Google OAuth2 thành công:
 * 1. Trích xuất thông tin Google Profile (email, name, picture)
 * 2. Tự động liên kết hoặc đăng ký tài khoản vào hệ thống
 * 3. Tạo JWT Token bảo mật
 * 4. Chuyển hướng người dùng về Frontend Dashboard kèm JWT Token
 */
@Component
public class OAuth2AuthenticationSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private static final Logger logger = LoggerFactory.getLogger(OAuth2AuthenticationSuccessHandler.class);

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @Autowired
    private CustomUserDetailsService userDetailsService;

    @Autowired(required = false)
    private com.example.demo.service.TeamFlowService teamFlowService;

    @Autowired(required = false)
    private EmailService emailService;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException, ServletException {
        if (!(authentication.getPrincipal() instanceof OAuth2User)) {
            super.onAuthenticationSuccess(request, response, authentication);
            return;
        }

        OAuth2User oauth2User = (OAuth2User) authentication.getPrincipal();
        String email = oauth2User.getAttribute("email");
        String name = oauth2User.getAttribute("name");
        String picture = oauth2User.getAttribute("picture");

        if (email == null || email.trim().isEmpty()) {
            email = oauth2User.getName();
        }
        if (name == null || name.trim().isEmpty()) {
            name = email.split("@")[0];
        }

        logger.info("Google OAuth2 Login Thành công: email='{}', name='{}'", email, name);

        // Đảm bảo tài khoản tồn tại trong UserDetails
        String role = "ROLE_STUDENT";
        if (!userDetailsService.userExists(email)) {
            userDetailsService.registerUser(
                    email,
                    "GOOGLE_OAUTH2_NO_PWD",
                    role,
                    name,
                    "GG-" + Math.abs(email.hashCode() % 100000),
                    "Google User"
            );
            logger.info("Tự động tạo tài khoản mới cho Google User: {}", email);
            if (emailService != null) {
                emailService.sendWelcomeEmail(email, name);
            }
        } else {
            CustomUserDetailsService.UserInfo info = userDetailsService.findUserInfo(email);
            if (info != null && info.getRole() != null) {
                role = info.getRole();
            }
        }

        // Tài khoản Google mới bắt đầu với không gian trống (tự tạo dự án/môn học riêng)
        // Tạo JWT Token
        String token = jwtTokenProvider.generateToken(email, role, name, "GG-AUTH");

        // Redirect URL về Frontend theo host hiện tại (mặc định http://localhost:8081)
        String baseOrigin = request.getScheme() + "://" + request.getServerName()
                + ((request.getServerPort() == 80 || request.getServerPort() == 443) ? "" : ":" + request.getServerPort());
        String targetUrl = UriComponentsBuilder.fromUriString(baseOrigin + "/#/auth-callback")
                .queryParam("token", token)
                .queryParam("email", URLEncoder.encode(email, StandardCharsets.UTF_8))
                .queryParam("name", URLEncoder.encode(name, StandardCharsets.UTF_8))
                .queryParam("role", URLEncoder.encode(role, StandardCharsets.UTF_8))
                .queryParam("picture", picture != null ? URLEncoder.encode(picture, StandardCharsets.UTF_8) : "")
                .build().toUriString();

        getRedirectStrategy().sendRedirect(request, response, targetUrl);
    }
}
