package com.example.jiraiya.rest;

import com.example.jiraiya.common.ApiResponse;
import com.example.jiraiya.entity.Document;
import io.swagger.annotations.Api;
import io.swagger.annotations.SwaggerDefinition;
import io.swagger.annotations.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@Api(tags = {"DocumentRest"})
@SwaggerDefinition(tags = {@Tag(name = "DocumentRest", description = "REST APIs for Document Management module")})
@PreAuthorize("isAuthenticated()")
public interface DocumentRest {

    @PostMapping("/upload")
    ApiResponse<List<Document>> uploadDocuments(
            @RequestParam("files") List<MultipartFile> files,
            @RequestParam("appId") String appId);

    @GetMapping("/download")
    ResponseEntity<byte[]> downloadDocument(
            @RequestParam(required = false) String filePath,
            @RequestParam(required = false) String id);

    @GetMapping("/download/{id}")
    ResponseEntity<byte[]> downloadDocumentById(@PathVariable("id") String id);

    @PostMapping(value = "/delete", produces = "application/json")
    ApiResponse<String> deleteDocument(@RequestBody Map<String, String> idMap);

    @GetMapping("/by-app/{appId}")
    ApiResponse<List<Document>> getDocumentsByAppId(@PathVariable("appId") String appId);

    @GetMapping
    ApiResponse<List<Document>> getAllDocuments();

    @GetMapping("/search")
    ApiResponse<Map<String, Object>> searchDocuments(
            @RequestParam String appId,
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "0") Integer lowerLimit,
            @RequestParam(defaultValue = "10") Integer upperLimit,
            @RequestParam(defaultValue = "creationTime") String orderBy,
            @RequestParam(defaultValue = "desc") String orderType);

    @GetMapping("/history")
    ApiResponse<List<Document>> getHistoryVersions(
            @RequestParam String fileName,
            @RequestParam String appId);

    @GetMapping("/latest")
    ApiResponse<Document> getLatestDocument(
            @RequestParam String fileName,
            @RequestParam String appId);

    @DeleteMapping("/by-app/{appId}")
    ApiResponse<String> deleteDocumentsByAppId(@PathVariable("appId") String appId);

    @GetMapping("/by-owner/{owner}")
    ApiResponse<List<Document>> getDocumentsByOwner(@PathVariable("owner") String owner);
}
