package com.example.jiraiya.util;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.Base64;


public class AesUtil {

    private static final String TRANSFORMATION = "AES/CBC/PKCS5Padding";
    private static final String AES_ALGORITHM = "AES";
    private static final int IV_LENGTH = 16; // 128-bit IV

    // Khóa bí mật mặc định của hệ thống
    public static final String DEFAULT_SECRET_KEY = "Educaze@DemoAESKey2026!";

    private AesUtil() {
        // Private constructor for utility class
    }


    public static String encrypt(String plainText) {
        return encrypt(plainText, DEFAULT_SECRET_KEY);
    }


    public static String decrypt(String cipherText) {
        return decrypt(cipherText, DEFAULT_SECRET_KEY);
    }


    public static String encrypt(String plainText, String secretKey) {
        if (plainText == null) {
            throw new IllegalArgumentException("Văn bản cần mã hóa không được để null!");
        }
        if (secretKey == null || secretKey.isBlank()) {
            secretKey = DEFAULT_SECRET_KEY;
        }

        try {
            // Tạo IV ngẫu nhiên 16 bytes cho mỗi lần mã hóa
            byte[] iv = new byte[IV_LENGTH];
            SecureRandom random = new SecureRandom();
            random.nextBytes(iv);
            IvParameterSpec ivSpec = new IvParameterSpec(iv);

            // Tạo SecretKeySpec từ chuỗi khóa (băm SHA-256 lấy 16 bytes = 128 bit)
            SecretKeySpec keySpec = getKeySpec(secretKey);

            // Cấu hình Cipher ở chế độ ENCRYPT
            Cipher cipher = Cipher.getInstance(TRANSFORMATION);
            cipher.init(Cipher.ENCRYPT_MODE, keySpec, ivSpec);

            byte[] encryptedBytes = cipher.doFinal(plainText.getBytes(StandardCharsets.UTF_8));

            // Ghép IV (16 bytes) + EncryptedBytes để giải mã ở đầu nhận
            byte[] combined = new byte[iv.length + encryptedBytes.length];
            System.arraycopy(iv, 0, combined, 0, iv.length);
            System.arraycopy(encryptedBytes, 0, combined, iv.length, encryptedBytes.length);

            return Base64.getEncoder().encodeToString(combined);

        } catch (Exception e) {
            throw new RuntimeException("Lỗi trong quá trình mã hóa AES: " + e.getMessage(), e);
        }
    }


    public static String decrypt(String cipherText, String secretKey) {
        if (cipherText == null || cipherText.isBlank()) {
            throw new IllegalArgumentException("Chuỗi mã hóa không được để trống!");
        }
        if (secretKey == null || secretKey.isBlank()) {
            secretKey = DEFAULT_SECRET_KEY;
        }

        try {
            byte[] combined = Base64.getDecoder().decode(cipherText);

            if (combined.length <= IV_LENGTH) {
                throw new IllegalArgumentException("Dữ liệu mã hóa không hợp lệ (độ dài quá ngắn)!");
            }

            // Tách IV từ 16 bytes đầu tiên
            byte[] iv = new byte[IV_LENGTH];
            System.arraycopy(combined, 0, iv, 0, IV_LENGTH);
            IvParameterSpec ivSpec = new IvParameterSpec(iv);

            // Tách phần dữ liệu mã hóa thực tế
            int encryptedLength = combined.length - IV_LENGTH;
            byte[] encryptedBytes = new byte[encryptedLength];
            System.arraycopy(combined, IV_LENGTH, encryptedBytes, 0, encryptedLength);

            // Tạo SecretKeySpec từ secretKey
            SecretKeySpec keySpec = getKeySpec(secretKey);

            // Cấu hình Cipher ở chế độ DECRYPT
            Cipher cipher = Cipher.getInstance(TRANSFORMATION);
            cipher.init(Cipher.DECRYPT_MODE, keySpec, ivSpec);

            byte[] originalBytes = cipher.doFinal(encryptedBytes);
            return new String(originalBytes, StandardCharsets.UTF_8);

        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Lỗi trong quá trình giải mã AES (Sai khóa hoặc dữ liệu hỏng): " + e.getMessage(), e);
        }
    }


    public static SecretKey generateKey(int n) throws NoSuchAlgorithmException {
        KeyGenerator keyGenerator = KeyGenerator.getInstance(AES_ALGORITHM);
        keyGenerator.init(n);
        return keyGenerator.generateKey();
    }


    public static String generateKeyBase64(int n) throws NoSuchAlgorithmException {
        SecretKey secretKey = generateKey(n);
        return Base64.getEncoder().encodeToString(secretKey.getEncoded());
    }


    private static SecretKeySpec getKeySpec(String myKey) throws NoSuchAlgorithmException {
        MessageDigest sha = MessageDigest.getInstance("SHA-256");
        byte[] key = myKey.getBytes(StandardCharsets.UTF_8);
        key = sha.digest(key);
        key = Arrays.copyOf(key, 16); // Lấy 16 bytes đầu = 128 bit
        return new SecretKeySpec(key, AES_ALGORITHM);
    }
}
