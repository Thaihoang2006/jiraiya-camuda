package com.example.jiraiya.rest.impl;

import com.example.jiraiya.rest.SwaggerDocsRest;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Endpoint cung cấp file OpenAPI/Swagger JSON đặc tả toàn bộ API hệ thống cho Frontend.
 * Hỗ trợ các chuẩn đường dẫn: /v3/api-docs, /api-docs, /swagger.json
 */
@RestController
@CrossOrigin(origins = "*", maxAge = 3600)
public class SwaggerDocsRestImpl implements SwaggerDocsRest {

    @Override
    @GetMapping(value = {"/v3/api-docs", "/api-docs", "/swagger.json"}, produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Resource> getSwaggerJson() {
        Resource resource = new ClassPathResource("static/swagger.json");
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_JSON)
                .body(resource);
    }
}
