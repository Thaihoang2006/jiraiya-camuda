package com.example.jiraiya.service;

import com.example.jiraiya.entity.Document;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

/**
 * DocumentService: Khai báo các nghiệp vụ quản lý tài liệu theo mẫu của thầy tại d:\Hocj\web\2,
 * kết hợp các nghiệp vụ mở rộng về lịch sử phiên bản (Version History) và quản lý tài liệu.
 */
public interface DocumentService {

    // 1. Upload danh sách file kèm Foreign Key nghiệp vụ (appId) và quản lý Version tự động
    List<Document> create(List<MultipartFile> files, String appId);

    // 2. Download tài liệu qua filePath (nhận byte[] từ MinIO)
    ResponseEntity<byte[]> download(String filePath);

    // 3. Download tài liệu qua Document ID
    ResponseEntity<byte[]> downloadById(String id);

    // 4. Xóa mềm tài liệu qua Map<String, String> id
    String delete(Map<String, String> id);

    // 5. Xác thực tài liệu hợp lệ từ Map
    Document fetchAndValidateDocumentById(Map<String, String> id);

    // 6. Tìm kiếm và phân trang tài liệu theo appId
    List<Document> getDoc(String query, Integer lowerLimit, Integer upperLimit, String orderBy, String orderType, String appId);

    // 7. Đếm số lượng tài liệu theo query và appId
    Integer getDocCount(String query, String appId);

    // 8. Lấy toàn bộ tài liệu của một appId
    List<Document> getDocumentsByAppId(String appId);

    // 9. Lấy toàn bộ tài liệu trong hệ thống
    List<Document> getAllDocuments();

    // 10. Xem lịch sử toàn bộ các phiên bản của một tài liệu
    List<Document> getHistoryVersions(String fileName, String appId);

    // 11. Lấy thông tin phiên bản mới nhất của tài liệu
    Document getLatestDocument(String fileName, String appId);

    // 12. Xóa mềm toàn bộ tài liệu theo appId
    void softDeleteByAppId(String appId);

    // 13. Lấy danh sách tài liệu theo người tải lên
    List<Document> getDocumentsByOwner(String owner);
}
