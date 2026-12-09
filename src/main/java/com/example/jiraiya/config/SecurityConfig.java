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

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /**
     * Quản lý người dùng trong hệ thống (admin, lecturer, student và tài khoản đăng ký mới)
     */
    @Bean
    public UserDetailsService userDetailsService(PasswordEncoder passwordEncoder) {
        customUserDetailsService.initDefaultUsers(passwordEncoder);
        return customUserDetailsService;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .cors(cors -> {})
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
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((request, response, authException) -> {
                            response.setStatus(jakarta.servlet.http.HttpServletResponse.SC_UNAUTHORIZED);
                            response.setCharacterEncoding("UTF-8");
                            response.setContentType("application/json;charset=UTF-8");
                            response.getWriter().write("{\"status\":401,\"error\":\"UNAUTHORIZED\",\"message\":\"Vui lòng đăng nhập để truy cập dữ liệu.\"}");
                        })
                )
                .oauth2Login(oauth2 -> oauth2
                        .loginPage("/#/login")
                        .successHandler(oauth2SuccessHandler)
                )
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)
                .addFilterBefore(securityShieldFilter, JwtAuthenticationFilter.class);

        return http.build();
    }
}
