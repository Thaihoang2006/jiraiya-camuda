package com.example.jiraiya.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Cấu hình SpringDoc OpenAPI 3 / Swagger UI cho toàn bộ hệ thống TeamFlow.
 * Cung cấp tài liệu API trực quan tại: /swagger-ui/index.html
 * Hỗ trợ xác thực kép: Bearer JWT Token và HTTP Basic Auth.
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI teamFlowOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("TeamFlow - Hệ Thống Quản Lý Đồ Án & Nhóm Học Tập REST API")
                        .description("Tài liệu đặc tả toàn bộ REST API của TeamFlow:\n" +
                                "- Xác thực & Bảo mật (JWT Token, Đăng ký, Đăng nhập)\n" +
                                "- Phân quyền đa cấp: Sinh viên (Admin, Leader, Member) & Giảng viên\n" +
                                "- Quản lý Dự án / Nhóm (Projects)\n" +
                                "- Quản lý Phân công & Nhiệm vụ (Tasks & Checklist)\n" +
                                "- Quản lý Lịch học & Deadline (Calendar & Events)\n" +
                                "- Trao đổi Nhóm (Team Chat)\n" +
                                "- Quản lý Lớp học (Class Info)")
                        .version("v1.0.0")
                        .contact(new Contact()
                                .name("TeamFlow Development Team")
                                .email("contact@teamflow.edu.vn"))
                        .license(new License().name("Apache 2.0").url("https://springdoc.org")))
                .addSecurityItem(new SecurityRequirement().addList("bearerAuth").addList("basicAuth"))
                .components(new Components()
                        .addSecuritySchemes("bearerAuth",
                                new SecurityScheme()
                                        .name("bearerAuth")
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("bearer")
                                        .bearerFormat("JWT")
                                        .description("Nhập chuỗi JWT Token nhận được từ API /api/auth/login"))
                        .addSecuritySchemes("basicAuth",
                                new SecurityScheme()
                                        .name("basicAuth")
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("basic")
                                        .description("Xác thực Basic Auth với username/password (ví dụ: admin/admin123, student/student123, lecturer/lecturer123)")));
    }
}
