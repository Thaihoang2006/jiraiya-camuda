package com.example.demo.service.impl;

import com.example.demo.constant.CoreConstants;
import com.example.demo.dao.IDocumentDao;
import com.example.demo.entity.Document;
import com.example.demo.exception.BusinessException;
import com.example.demo.exception.ValidationException;
import com.example.demo.service.DocumentService;
import com.example.demo.service.MinioStorageService;
import org.apache.commons.io.FilenameUtils;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.util.*;

@Service
@Transactional
public class DocumentServiceImpl implements DocumentService {

    private static final Logger logger = LogManager.getLogger(DocumentServiceImpl.class);

    private final IDocumentDao documentDao;
    private final MinioStorageService minioStorageService;

    public DocumentServiceImpl(IDocumentDao documentDao, MinioStorageService minioStorageService) {
        this.documentDao = documentDao;
        this.minioStorageService = minioStorageService;
    }

    @Override
    public List<Document> getDoc(String query, Integer lowerLimit, Integer upperLimit, String orderBy, String orderType, String appId) {
        if (appId == null || appId.isBlank()) {
            throw new ValidationException(CoreConstants.INVALID_DOCUMENT);
        }
        return documentDao.getDoc(query, lowerLimit, upperLimit, orderBy, orderType, appId);
    }

    @Override
    public Integer getDocCount(String query, String appId) {
        if (appId == null || appId.isBlank()) {
            throw new ValidationException(CoreConstants.INVALID_DOCUMENT);
        }
        return documentDao.getDocCount(query, appId);
    }

    @Override
    @Transactional
    public List<Document> create(List<MultipartFile> files, String appId) {
        if (appId == null || appId.isBlank()) {
            throw new ValidationException("appId (Foreign Key nghiệp vụ) không được để trống!");
        }

        if (files == null || files.isEmpty()) {
            throw new ValidationException(CoreConstants.FILE_IS_INVALID);
        }

        List<Document> documentList = new ArrayList<>();

        for (MultipartFile file : files) {
            if (file != null && !file.isEmpty() && file.getOriginalFilename() != null && !file.getOriginalFilename().isBlank()) {
                String originalFilename = file.getOriginalFilename();

                // 1. Kiểm tra ký tự đặc biệt trong tên file
                if (checkFileNameSpecialChar(originalFilename)) {
                    String baseName = originalFilename.contains(".") ? originalFilename.substring(0, originalFilename.lastIndexOf('.')) : originalFilename;
                    logger.info("File name base length: {}", baseName.length());

                    // 2. Kiểm tra độ dài tên file <= 50 ký tự
                    if (baseName.length() <= 50) {
                        // 3. Kiểm tra định dạng đuôi file
                        InputStream inputStream = validateFileExtension(file);
                        logger.info("File Name: {}", originalFilename);

                        String extension = FilenameUtils.getExtension(originalFilename);
                        String uniqueObjectName = UUID.randomUUID() + (extension != null && !extension.isBlank() ? "." + extension : "");

                        // 4. Lưu file nhị phân lên MinIO Object Storage
                        String fileobj = minioStorageService.uploadFile(
                                inputStream,
                                uniqueObjectName,
                                file.getContentType(),
                                file.getSize()
                        );

                        // 5. Kiểm tra tài liệu đã tồn tại với tên này cho appId chưa (Xử lý Version)
                        Document documentDetail = documentDao.getDocumentName(originalFilename, appId);
                        if (documentDetail == null) {
                            // Tạo phiên bản đầu tiên (Version 1.0)
                            Document docData = createDocument(originalFilename, appId, fileobj);
                            documentList.add(docData);
                        } else {
                            // Tạo phiên bản mới (Version mới, tắt active bản cũ)
                            logger.info("Tên tài liệu đã tồn tại, tiến hành tạo Version mới: {}", documentDetail.getName());
                            Document docDataWithNewVersion = createDocumentWithNewVersion(originalFilename, appId, fileobj, documentDetail);
                            documentList.add(docDataWithNewVersion);
                        }
                    } else {
                        throw new ValidationException(CoreConstants.FILE_SIZE_CHECK);
                    }
                } else {
                    throw new ValidationException(CoreConstants.FILE_NAME_SHOULD_NOT_CONTAIN_SPECIAL_CHARACTERS);
                }
            } else {
                throw new BusinessException(CoreConstants.FILE_CANNOT_BE_NULL);
            }
        }

        return documentList;
    }

    /**
     * Tạo tài liệu phiên bản mới khi trùng tên file:
     * - Bản ghi cũ: active = false
     * - Bản ghi mới: version = bản cũ + 1.0, active = true
     */
    public Document createDocumentWithNewVersion(String fileName, String appId, String fileobj, Document documentDetail) {
        Document doc = new Document();
        setDocumentDetails(fileName, appId, fileobj, doc);

        if (Boolean.TRUE.equals(documentDetail.getActive())) {
            documentDetail.setActive(false);
            documentDao.update(documentDetail);
        }

        Double versionCount = documentDetail.getVersion() != null ? documentDetail.getVersion() : 1.0;
        doc.setVersion(versionCount + 1.0);
        return documentDao.create(doc);
    }

    /**
     * Gán các trường thông tin cơ bản cho Document
     */
    private void setDocumentDetails(String fileName, String appId, String fileobj, Document doc) {
        doc.setAppId(appId);
        doc.setName(fileName);
        doc.setPath(fileobj);
        doc.setOwner(getLoggedInUserName());
    }

    /**
     * Tạo mới tài liệu lần đầu (Version 1.0)
     */
    public Document createDocument(String fileName, String appId, String fileobj) {
        Document doc = new Document();
        setDocumentDetails(fileName, appId, fileobj, doc);
        doc.setVersion(1.0);
        return documentDao.create(doc);
    }

    @Override
    @Transactional
    public String delete(Map<String, String> id) {
        Document document = fetchAndValidateDocumentById(id);
        logger.info("Soft deleting document name: {}, id: {}", document.getName(), document.getId());
        documentDao.softDelete(document.getId());
        return CoreConstants.SUCCESS_JSON;
    }

    @Override
    public Document fetchAndValidateDocumentById(Map<String, String> id) {
        if (id == null) {
            throw new ValidationException(CoreConstants.INVALID_DOCUMENT);
        }

        String docId = id.get(CoreConstants.ID);
        if (docId == null) {
            docId = id.get("id");
        }

        if (docId != null && !docId.isBlank()) {
            Document document = documentDao.findByPk(docId);
            if (document != null && !Boolean.TRUE.equals(document.getDeleted())) {
                return document;
            }
        }
        throw new ValidationException(CoreConstants.INVALID_DOCUMENT);
    }

    public String getLoggedInUserName() {
        return "SystemUser";
    }

    @Override
    public ResponseEntity<byte[]> download(String filePath) {
        if (filePath == null || filePath.isBlank()) {
            throw new ValidationException("Đường dẫn file không hợp lệ!");
        }

        byte[] data = minioStorageService.downloadFile(filePath);
        String fileName = FilenameUtils.getName(filePath);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileName + "\"")
                .body(data);
    }

    @Override
    public ResponseEntity<byte[]> downloadById(String id) {
        Document document = documentDao.findByPk(id);
        if (document == null || Boolean.TRUE.equals(document.getDeleted())) {
            throw new ValidationException(CoreConstants.INVALID_DOCUMENT);
        }

        byte[] data = minioStorageService.downloadFile(document.getPath());
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + document.getName() + "\"")
                .body(data);
    }

    /**
     * Kiểm tra định dạng đuôi file theo đúng chuẩn
     */
    private InputStream validateFileExtension(MultipartFile file) {
        InputStream inputStream = null;
        String extension = FilenameUtils.getExtension(file.getOriginalFilename());
        String[] docsExtensions = {
                CoreConstants.PDF, CoreConstants.XLSX, CoreConstants.XLS,
                CoreConstants.DOC, CoreConstants.DOCX, CoreConstants.JPG,
                CoreConstants.JPEG, CoreConstants.PNG
        };

        logger.info("Extension from multipart: {}", extension);
        try {
            if (extension != null && Arrays.asList(docsExtensions).contains(extension.toLowerCase())) {
                inputStream = file.getInputStream();
            } else {
                throw new BusinessException(CoreConstants.FILE_EXTENSION_NOT_SUPPORTED);
            }
        } catch (IOException e) {
            logger.error("Lỗi khi đọc InputStream: {}", e.getMessage(), e);
        }
        return inputStream;
    }

    /**
     * Kiểm tra tên file không chứa ký tự nguy hiểm / đặc biệt
     */
    public static boolean checkFileNameSpecialChar(String fileName) {
        if (fileName == null || fileName.isBlank()) {
            return false;
        }
        return fileName.matches("^[a-zA-Z0-9._ -]+$");
    }

    @Override
    public List<Document> getDocumentsByAppId(String appId) {
        if (appId == null || appId.isBlank()) {
            throw new ValidationException("appId không được để trống!");
        }
        return documentDao.findActiveDocuments(appId);
    }

    @Override
    public List<Document> getAllDocuments() {
        return documentDao.findAll();
    }

    @Override
    public List<Document> getHistoryVersions(String fileName, String appId) {
        if (fileName == null || fileName.isBlank() || appId == null || appId.isBlank()) {
            throw new ValidationException("fileName và appId không được để trống khi tra cứu lịch sử!");
        }
        return documentDao.findHistoryVersions(fileName, appId);
    }

    @Override
    public Document getLatestDocument(String fileName, String appId) {
        if (fileName == null || fileName.isBlank() || appId == null || appId.isBlank()) {
            throw new ValidationException("fileName và appId không được để trống!");
        }
        Document doc = documentDao.findLatestVersion(fileName, appId);
        if (doc == null) {
            throw new ValidationException("Không tìm thấy tài liệu phù hợp!");
        }
        return doc;
    }

    @Override
    @Transactional
    public void softDeleteByAppId(String appId) {
        if (appId == null || appId.isBlank()) {
            throw new ValidationException("appId không được để trống!");
        }
        documentDao.softDeleteByAppId(appId);
    }

    @Override
    public List<Document> getDocumentsByOwner(String owner) {
        if (owner == null || owner.isBlank()) {
            throw new ValidationException("owner không được để trống!");
        }
        return documentDao.findByOwner(owner);
    }
}
