package com.example.jiraiya.config;

import com.example.jiraiya.service.CustomUserDetailsService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

/**
 * Filter chặn mọi request để kiểm tra Bearer JWT Token ở Header Authorization.
 * Nếu token hợp lệ, nạp thông tin User vào Spring SecurityContextHolder.
 */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @Autowired
    private CustomUserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        try {
            // Bước 1: Đọc Bearer Token từ header "Authorization: Bearer <token>"
            String jwt = getJwtFromRequest(request);

            // Bước 2: Xác minh chữ ký & thời hạn JWT trước khi nạp vào SecurityContext
            if (StringUtils.hasText(jwt) && jwtTokenProvider.validateToken(jwt)) {
                String username = jwtTokenProvider.getUsernameFromToken(jwt);

                UserDetails userDetails;
                try {
                    // Ưu tiên tải user đầy đủ từ CSDL / bộ nhớ quản lý tài khoản
                    userDetails = userDetailsService.loadUserByUsername(username);
                } catch (UsernameNotFoundException ex) {
                    // Fallback an toàn từ claim trong JWT khi chạy test hoặc DB chưa đồng bộ lại user
                    String role = jwtTokenProvider.getRoleFromToken(jwt);
                    if (role == null || role.isBlank()) {
                        role = "ROLE_STUDENT";
                    } else if (!role.startsWith("ROLE_")) {
                        role = "ROLE_" + role;
                    }
                    userDetails = new User(
                            username,
                            "",
                            Collections.singletonList(new SimpleGrantedAuthority(role))
                    );
                }
                if (userDetails != null) {
                    // Bước 3: Gắn đối tượng Authentication vào luồng hiện tại để @PreAuthorize sử dụng
                    UsernamePasswordAuthenticationToken authentication =
                            new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
                    authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                    SecurityContextHolder.getContext().setAuthentication(authentication);
                }
            }
        } catch (Exception ex) {
            logger.error("Không thể thiết lập xác thực người dùng trong security context", ex);
        }

        filterChain.doFilter(request, response);
    }

    /**
     * Tách chuỗi JWT thô từ header Authorization (bỏ tiền tố "Bearer ").
     */
    private String getJwtFromRequest(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        return null;
    }
}
