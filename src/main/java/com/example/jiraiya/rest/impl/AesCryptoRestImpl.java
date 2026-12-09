package com.example.jiraiya.rest.impl;

import com.example.jiraiya.rest.AesCryptoRest;
import com.example.jiraiya.util.AesUtil;
import com.example.jiraiya.wrapper.AesCryptoWrapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Triển khai REST API cho các thao tác mã hóa / giải mã AES.
 */
@RestController
@RequestMapping("/api/crypto/aes")
@CrossOrigin(origins = "*", maxAge = 3600)
public class AesCryptoRestImpl implements AesCryptoRest {

    private static final Logger logger = LoggerFactory.getLogger(AesCryptoRestImpl.class);

    @Override
    public ResponseEntity<AesCryptoWrapper> encrypt(AesCryptoWrapper request) {
        try {
            logger.info("Yêu cầu mã hóa AES...");
            if (request == null || request.getData() == null) {
                return ResponseEntity.badRequest().build();
            }

            String cipherText = AesUtil.encrypt(request.getData(), request.getSecretKey());
            AesCryptoWrapper response = new AesCryptoWrapper(
                    request.getData(),
                    request.getSecretKey(),
                    cipherText
            );
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Lỗi khi thực hiện mã hóa AES: ", e);
            throw e;
        }
    }

    @Override
    public ResponseEntity<AesCryptoWrapper> decrypt(AesCryptoWrapper request) {
        try {
            logger.info("Yêu cầu giải mã AES...");
            if (request == null || request.getData() == null) {
                return ResponseEntity.badRequest().build();
            }

            String plainText = AesUtil.decrypt(request.getData(), request.getSecretKey());
            AesCryptoWrapper response = new AesCryptoWrapper(
                    request.getData(),
                    request.getSecretKey(),
                    plainText
            );
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Lỗi khi thực hiện giải mã AES: ", e);
            throw e;
        }
    }

    @Override
    public ResponseEntity<String> generateKey(int keySize) {
        try {
            logger.info("Yêu cầu tạo khóa ngẫu nhiên AES với kích thước {} bit", keySize);
            if (keySize != 128 && keySize != 192 && keySize != 256) {
                return ResponseEntity.badRequest().body("Kích thước khóa không hợp lệ! Chỉ chấp nhận 128, 192 hoặc 256 bit.");
            }
            String base64Key = AesUtil.generateKeyBase64(keySize);
            return ResponseEntity.ok(base64Key);
        } catch (Exception e) {
            logger.error("Lỗi khi tạo khóa AES: ", e);
            return ResponseEntity.internalServerError().body("Lỗi khi tạo khóa AES: " + e.getMessage());
        }
    }
}
