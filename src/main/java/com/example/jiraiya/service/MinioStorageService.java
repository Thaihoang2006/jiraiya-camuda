package com.example.jiraiya.service;

import com.example.jiraiya.config.MinioConfig;
import io.minio.*;
import org.apache.commons.io.IOUtils;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.stereotype.Service;

import java.io.InputStream;

@Service
public class MinioStorageService {

    private static final Logger logger = LogManager.getLogger(MinioStorageService.class);

    private final MinioClient minioClient;
    private final String bucketName;

    public MinioStorageService(MinioClient minioClient, MinioConfig minioConfig) {
        this.minioClient = minioClient;
        this.bucketName = minioConfig.getBucketName();
    }

    /**
     * Khởi tạo bucket trên MinIO nếu chưa tồn tại
     */
    public void ensureBucketExists() {
        try {
            boolean exists = minioClient.bucketExists(
                    BucketExistsArgs.builder().bucket(bucketName).build()
            );
            if (!exists) {
                minioClient.makeBucket(
                        MakeBucketArgs.builder().bucket(bucketName).build()
                );
                logger.info("Đã tạo mới MinIO bucket: {}", bucketName);
            }
        } catch (Exception e) {
            logger.warn("Không thể kiểm tra hoặc tạo bucket trên MinIO: {}", e.getMessage());
        }
    }

    /**
     * Tải file lên MinIO
     */
    public String uploadFile(InputStream inputStream, String objectName, String contentType, long size) {
        try {
            ensureBucketExists();
            minioClient.putObject(
                    PutObjectArgs.builder()
                            .bucket(bucketName)
                            .object(objectName)
                            .stream(inputStream, size, -1)
                            .contentType(contentType != null ? contentType : "application/octet-stream")
                            .build()
            );
            logger.info("Upload file thành công lên MinIO: {}/{}", bucketName, objectName);
            return bucketName + "/" + objectName;
        } catch (Exception e) {
            logger.error("Lỗi khi upload file lên MinIO: {}", e.getMessage(), e);
            throw new RuntimeException("Lỗi lưu trữ MinIO: " + e.getMessage(), e);
        }
    }

    /**
     * Tải dữ liệu byte[] từ MinIO về để download
     */
    public byte[] downloadFile(String objectName) {
        // Nếu objectName chứa prefix 'documents/', loại bỏ để lấy objectName thật
        if (objectName.startsWith(bucketName + "/")) {
            objectName = objectName.substring(bucketName.length() + 1);
        }

        try (InputStream stream = minioClient.getObject(
                GetObjectArgs.builder()
                        .bucket(bucketName)
                        .object(objectName)
                        .build()
        )) {
            return IOUtils.toByteArray(stream);
        } catch (Exception e) {
            logger.error("Lỗi khi tải file từ MinIO (object={}): {}", objectName, e.getMessage(), e);
            throw new RuntimeException("Không thể tải file từ MinIO: " + e.getMessage(), e);
        }
    }

    /**
     * Xóa file khỏi MinIO
     */
    public void deleteFile(String objectName) {
        if (objectName.startsWith(bucketName + "/")) {
            objectName = objectName.substring(bucketName.length() + 1);
        }

        try {
            minioClient.removeObject(
                    RemoveObjectArgs.builder()
                            .bucket(bucketName)
                            .object(objectName)
                            .build()
            );
            logger.info("Đã xóa file trên MinIO: {}/{}", bucketName, objectName);
        } catch (Exception e) {
            logger.warn("Cảnh báo khi xóa file trên MinIO: {}", e.getMessage());
        }
    }
}
