package com.example.jiraiya.rest.impl;

import com.example.jiraiya.common.ApiResponse;
import com.example.jiraiya.entity.Document;
import com.example.jiraiya.rest.DocumentRest;
import com.example.jiraiya.service.DocumentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * REST Service cho Quản lý Tài liệu (Document Management).
 * Toàn bộ các API trả về ApiResponse thống nhất; các ngoại lệ sẽ tự động được
 * gom về CommonRestExceptionHandler.
 */
@RestController
@RequestMapping("/api/documents")
@CrossOrigin
public class DocumentRestImpl implements DocumentRest {

    private final DocumentService documentService;

    public DocumentRestImpl(DocumentService documentService) {
        this.documentService = documentService;
    }

    /**
     * 1. Upload danh sách tài liệu
     */
    @Override
    @PostMapping("/upload")
    public ApiResponse<List<Document>> uploadDocuments(
            @RequestParam("files") List<MultipartFile> files,
            @RequestParam("appId") String appId) {

        List<Document> created = documentService.create(files, appId);
        return ApiResponse.success("Tải lên tài liệu thành công!", created);
    }

    /**
     * 2. Download tài liệu qua file path hoặc document id
     */
    @Override
    @GetMapping("/download")
    public ResponseEntity<byte[]> downloadDocument(
            @RequestParam(required = false) String filePath,
            @RequestParam(required = false) String id) {

        if (id != null && !id.isBlank()) {
            return documentService.downloadById(id);
        }
        return documentService.download(filePath);
    }

    /**
     * 3. Download tài liệu trực tiếp theo ID trên URL
     */
    @Override
    @GetMapping("/download/{id}")
    public ResponseEntity<byte[]> downloadDocumentById(@PathVariable String id) {
        return documentService.downloadById(id);
    }

    /**
     * 4. Xóa mềm tài liệu qua body JSON {"id": "..."} theo mẫu của thầy
     */
    @Override
    @PostMapping(value = "/delete", produces = "application/json")
    public ApiResponse<String> deleteDocument(@RequestBody Map<String, String> idMap) {
        String result = documentService.delete(idMap);
        return ApiResponse.success("Xóa tài liệu thành công!", result);
    }

    /**
     * 5. Lấy danh sách tài liệu theo appId (Foreign Key nghiệp vụ)
     */
    @Override
    @GetMapping("/by-app/{appId}")
    public ApiResponse<List<Document>> getDocumentsByAppId(@PathVariable String appId) {
        return ApiResponse.success(documentService.getDocumentsByAppId(appId));
    }

    /**
     * 6. Lấy toàn bộ tài liệu trong hệ thống
     */
    @Override
    @GetMapping
    public ApiResponse<List<Document>> getAllDocuments() {
        return ApiResponse.success(documentService.getAllDocuments());
    }

    /**
     * 7. Tìm kiếm và phân trang tài liệu theo appId
     */
    @Override
    @GetMapping("/search")
    public ApiResponse<Map<String, Object>> searchDocuments(
            @RequestParam String appId,
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "0") Integer lowerLimit,
            @RequestParam(defaultValue = "10") Integer upperLimit,
            @RequestParam(defaultValue = "creationTime") String orderBy,
            @RequestParam(defaultValue = "desc") String orderType) {

        List<Document> docs = documentService.getDoc(query, lowerLimit, upperLimit, orderBy, orderType, appId);
        Integer total = documentService.getDocCount(query, appId);

        Map<String, Object> result = new HashMap<>();
        result.put("documents", docs);
        result.put("total", total);
        return ApiResponse.success(result);
    }

    /**
     * 8. Xem lịch sử các phiên bản (Version History) của một file
     */
    @Override
    @GetMapping("/history")
    public ApiResponse<List<Document>> getHistoryVersions(
            @RequestParam String fileName,
            @RequestParam String appId) {
        return ApiResponse.success(documentService.getHistoryVersions(fileName, appId));
    }

    /**
     * 9. Lấy phiên bản mới nhất của một file
     */
    @Override
    @GetMapping("/latest")
    public ApiResponse<Document> getLatestDocument(
            @RequestParam String fileName,
            @RequestParam String appId) {
        return ApiResponse.success(documentService.getLatestDocument(fileName, appId));
    }

    /**
     * 10. Xóa mềm toàn bộ tài liệu thuộc appId
     */
    @Override
    @DeleteMapping("/by-app/{appId}")
    public ApiResponse<String> deleteDocumentsByAppId(@PathVariable String appId) {
        documentService.softDeleteByAppId(appId);
        return ApiResponse.success("Đã xóa toàn bộ tài liệu của ứng dụng: " + appId, null);
    }

    /**
     * 11. Lấy danh sách tài liệu theo người tải lên (owner)
     */
    @Override
    @GetMapping("/by-owner/{owner}")
    public ApiResponse<List<Document>> getDocumentsByOwner(@PathVariable String owner) {
        return ApiResponse.success(documentService.getDocumentsByOwner(owner));
    }
}
