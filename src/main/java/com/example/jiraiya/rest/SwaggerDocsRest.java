package com.example.jiraiya.rest;

import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;

public interface SwaggerDocsRest {

    @GetMapping(value = {"/v3/api-docs", "/api-docs", "/swagger.json"}, produces = MediaType.APPLICATION_JSON_VALUE)
    ResponseEntity<Resource> getSwaggerJson();
}
