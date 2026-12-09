package com.example.jiraiya.dao;

import com.example.jiraiya.entity.Document;
import com.example.jiraiya.hibernateDao.IGenericDao;

import java.util.List;

/**
 * Interface IDocumentDao: Khai báo các phương thức quản lý tài liệu.
 * Kế thừa toàn bộ hệ thống API phong phú của IGenericDao và bổ sung các hàm đặc thù cho Document.
 */
public interface IDocumentDao extends IGenericDao<String, Document> {

    // ========================================================
    // 1. CÁC PHƯƠNG THỨC GỐC THEO CHUẨN CỦA THẦY TẠI D:\HOCJ\WEB\1
    // ========================================================

    Document findByPk(String id);

    Document getDocumentName(String fileName, String appId);

    List<Document> getDocumentByAppId(String appId);

    List<Document> getDoc(String query, Integer lowerLimit, Integer upperLimit, String orderBy, String orderType, String appId);

    Integer getDocCount(String query, String appId);

    // ========================================================
    // 2. CÁC PHƯƠNG THỨC MỞ RỘNG TÁI SỬ DỤNG HIBERNATE GENERIC DAO
    // ========================================================

    /**
     * Tìm phiên bản mới nhất của file theo tên và appId
     */
    Document findLatestVersion(String fileName, String appId);

    /**
     * Lấy toàn bộ lịch sử các version (từ mới đến cũ) của file
     */
    List<Document> findHistoryVersions(String fileName, String appId);

    /**
     * Kiểm tra file đã tồn tại và đang active hay chưa
     */
    boolean existsByNameAndAppId(String fileName, String appId);

    /**
     * Xóa mềm (Soft Delete) một tài liệu theo ID
     */
    int softDelete(String id);

    /**
     * Xóa mềm toàn bộ tài liệu thuộc về một appId
     */
    int softDeleteByAppId(String appId);

    /**
     * Tìm danh sách tài liệu theo người tải lên (owner)
     */
    List<Document> findByOwner(String owner);

    /**
     * Đếm số lượng tài liệu đang active thuộc về appId
     */
    long countActiveByAppId(String appId);

    /**
     * Lấy danh sách tài liệu đang active (chưa bị xóa) của appId
     */
    List<Document> findActiveDocuments(String appId);
}
