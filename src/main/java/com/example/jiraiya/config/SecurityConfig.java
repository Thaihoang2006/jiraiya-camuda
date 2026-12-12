package com.example.jiraiya.config;

import com.example.jiraiya.service.CustomUserDetailsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

/**
 * Cấu hình bảo mật và phân quyền hệ thống (Spring Security + Role-Based Access Control).
 * Kích hoạt @EnableMethodSecurity(prePostEnabled = true) để các annotation @PreAuthorize
 * hoạt động chuẩn xác theo từng Role: ADMIN, LECTURER, STUDENT và quyền theo Nhóm (LEADER, MEMBER).
 * Hỗ trợ đồng thời JWT Token Filter, Basic Auth cho Swagger/Postman/Test và tài khoản động.
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity(prePostEnabled = true)
public class SecurityConfig {

    @Autowired
    private JwtAuthenticationFilter jwtAuthenticationFilter;

    @Autowired
    private SecurityShieldFilter securityShieldFilter;

    @Autowired
    private CustomUserDetailsService customUserDetailsService;

    @Autowired(required = false)
    private OAuth2AuthenticationSuccessHandler oauth2SuccessHandler;

    /**
     * Khai báo bộ mã hóa mật khẩu BCrypt (tự động tạo salt ngẫu nhiên mỗi lần hash).
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /**
     * Khởi tạo UserDetailsService kèm các tài khoản mẫu mặc định của hệ thống.
     */
    @Bean
    public UserDetailsService userDetailsService(PasswordEncoder passwordEncoder) {
        customUserDetailsService.initDefaultUsers(passwordEncoder);
        return customUserDetailsService;
    }

    /**
     * Chuỗi Filter bảo mật chính cho toàn bộ HTTP request:
     * 1. Tắt CSRF vì API dùng Bearer JWT (stateless), giữ security headers chống clickjacking & MIME sniffing.
     * 2. Phân tầng đường dẫn: /swagger-ui chỉ ADMIN; /api/auth + static frontend mở công khai; /api/** bắt buộc xác thực.
     * 3. Chèn SecurityShieldFilter chạy trước JwtAuthenticationFilter để chặn tấn công ngay từ vòng ngoài.
     */
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .cors(cors -> {})
                // Chặn nhúng iframe (Clickjacking) và bật X-Content-Type-Options: nosniff
                .headers(headers -> headers
                        .frameOptions(frame -> frame.deny())
                        .contentTypeOptions(ct -> {})
                )
                .authorizeHttpRequests(auth -> auth
                        // Chỉ ADMIN mới xem được Swagger / OpenAPI Docs
                        .requestMatchers(
                                "/swagger-ui/**",
                                "/swagger-ui.html",
                                "/v3/api-docs/**",
                                "/swagger-resources/**",
                                "/webjars/**"
                        ).hasRole("ADMIN")
                        // Cho phép truy cập API đăng nhập, đăng ký & Google OAuth2
                        .requestMatchers("/api/auth/login", "/api/auth/register", "/oauth2/**", "/login/oauth2/**").permitAll()
                        // Cho phép truy cập trang web frontend & tài nguyên tĩnh
                        .requestMatchers("/", "/index.html", "/assets/**", "/css/**", "/js/**", "/images/**", "/favicon.ico").permitAll()
                        // Mọi API khác bắt buộc phải đăng nhập hợp lệ
                        .requestMatchers("/api/**").authenticated()
                        .anyRequest().permitAll()
                )
                // Trả JSON 401 đồng nhất cho API thay vì redirect HTML khi chưa có hoặc hết hạn JWT
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((request, response, authException) -> {
                            response.setStatus(jakarta.servlet.http.HttpServletResponse.SC_UNAUTHORIZED);
                            response.setCharacterEncoding("UTF-8");
                            response.setContentType("application/json;charset=UTF-8");
                            response.getWriter().write("{\"status\":401,\"error\":\"UNAUTHORIZED\",\"message\":\"Vui lòng đăng nhập để truy cập dữ liệu.\"}");
                        })
                )
                // Cấu hình luồng đăng nhập Google OAuth2 và handler sinh JWT sau khi xác thực thành công
                .oauth2Login(oauth2 -> oauth2
                        .loginPage("/#/login")
                        .successHandler(oauth2SuccessHandler)
                )
                // Thứ tự chạy filter: SecurityShieldFilter -> JwtAuthenticationFilter -> UsernamePasswordAuthenticationFilter
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)
                .addFilterBefore(securityShieldFilter, JwtAuthenticationFilter.class);

        return http.build();
    }
}
