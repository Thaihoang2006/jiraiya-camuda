package com.example.jiraiya;

import com.example.jiraiya.rest.AesCryptoRest;
import com.example.jiraiya.rest.impl.AesCryptoRestImpl;
import com.example.jiraiya.util.AesUtil;
import com.example.jiraiya.wrapper.AesCryptoWrapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authorization.AuthorizationDeniedException;
import org.springframework.security.test.context.support.WithMockUser;

import javax.crypto.SecretKey;
import java.lang.reflect.Constructor;
import java.security.NoSuchAlgorithmException;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
public class AesCryptoTest {

    @Autowired
    private AesCryptoRest aesCryptoRest;

    // ==========================================
    // 1. UNIT TEST CHO AesUtil
    // ==========================================

    @Test
    void testAesUtil_DefaultKeyEncryptDecrypt() {
        String originalText = "Xin chào Đại học Bách Khoa Hà Nội! 2026";
        String cipherText = AesUtil.encrypt(originalText);

        assertNotNull(cipherText);
        assertNotEquals(originalText, cipherText);

        String decryptedText = AesUtil.decrypt(cipherText);
        assertEquals(originalText, decryptedText);
    }

    @Test
    void testAesUtil_CustomKeyEncryptDecrypt() {
        String originalText = "Dữ liệu tuyệt mật của hệ thống Educaze";
        String customKey = "CustomP@ssw0rd!2026";

        String cipherText = AesUtil.encrypt(originalText, customKey);
        assertNotNull(cipherText);

        String decryptedText = AesUtil.decrypt(cipherText, customKey);
        assertEquals(originalText, decryptedText);
    }

    @Test
    void testAesUtil_BlankSecretKeyUsesDefault() {
        String originalText = "Test with blank secret key";
        String cipherText1 = AesUtil.encrypt(originalText, "");
        String cipherText2 = AesUtil.encrypt(originalText, "   ");

        assertEquals(originalText, AesUtil.decrypt(cipherText1, null));
        assertEquals(originalText, AesUtil.decrypt(cipherText2, ""));
    }

    @Test
    void testAesUtil_InvalidInputs() {
        // Plain text null
        assertThrows(IllegalArgumentException.class, () -> AesUtil.encrypt(null));
        assertThrows(IllegalArgumentException.class, () -> AesUtil.encrypt(null, "someKey"));

        // Cipher text null or blank
        assertThrows(IllegalArgumentException.class, () -> AesUtil.decrypt(null));
        assertThrows(IllegalArgumentException.class, () -> AesUtil.decrypt(""));
        assertThrows(IllegalArgumentException.class, () -> AesUtil.decrypt("   "));

        // Dữ liệu mã hóa quá ngắn (<= 16 bytes IV)
        String shortBase64 = java.util.Base64.getEncoder().encodeToString(new byte[10]);
        assertThrows(IllegalArgumentException.class, () -> AesUtil.decrypt(shortBase64));

        // Chuỗi base64 lỗi / hỏng
        assertThrows(RuntimeException.class, () -> AesUtil.decrypt("NotABase64String!!!@@@"));

        // Giải mã bằng sai mật khẩu
        String cipher = AesUtil.encrypt("Secret message", "KeyCorrect");
        assertThrows(RuntimeException.class, () -> AesUtil.decrypt(cipher, "KeyWrong123"));
    }

    @Test
    void testAesUtil_GenerateKey() throws NoSuchAlgorithmException {
        SecretKey key128 = AesUtil.generateKey(128);
        assertNotNull(key128);
        assertEquals(16, key128.getEncoded().length); // 128 bit = 16 bytes

        SecretKey key256 = AesUtil.generateKey(256);
        assertNotNull(key256);
        assertEquals(32, key256.getEncoded().length); // 256 bit = 32 bytes

        String base64Key128 = AesUtil.generateKeyBase64(128);
        assertNotNull(base64Key128);
        assertFalse(base64Key128.isBlank());

        String base64Key256 = AesUtil.generateKeyBase64(256);
        assertNotNull(base64Key256);
        assertFalse(base64Key256.isBlank());
    }

    @Test
    void testAesUtil_PrivateConstructorCoverage() throws Exception {
        Constructor<AesUtil> constructor = AesUtil.class.getDeclaredConstructor();
        constructor.setAccessible(true);
        AesUtil instance = constructor.newInstance();
        assertNotNull(instance);
    }

    // ==========================================
    // 2. UNIT TEST CHO AesCryptoWrapper
    // ==========================================

    @Test
    void testAesCryptoWrapper() {
        AesCryptoWrapper w1 = new AesCryptoWrapper();
        assertNull(w1.getData());
        assertNull(w1.getSecretKey());
        assertNull(w1.getResult());

        AesCryptoWrapper w2 = new AesCryptoWrapper("hello");
        assertEquals("hello", w2.getData());

        AesCryptoWrapper w3 = new AesCryptoWrapper("hello", "key123");
        assertEquals("hello", w3.getData());
        assertEquals("key123", w3.getSecretKey());

        AesCryptoWrapper w4 = new AesCryptoWrapper("hello", "key123", "resultCipher");
        assertEquals("hello", w4.getData());
        assertEquals("key123", w4.getSecretKey());
        assertEquals("resultCipher", w4.getResult());

        w1.setData("newData");
        w1.setSecretKey("newKey");
        w1.setResult("newResult");
        assertEquals("newData", w1.getData());
        assertEquals("newKey", w1.getSecretKey());
        assertEquals("newResult", w1.getResult());
    }

    // ==========================================
    // 3. SECURITY TESTS VỚI SPRING SECURITY (@PreAuthorize)
    // ==========================================

    @Test
    @WithMockUser(username = "student_user", roles = {"STUDENT"})
    void testSecurity_Encrypt_StudentAllowed() {
        AesCryptoWrapper req = new AesCryptoWrapper("Bảo mật thông tin sinh viên", "studentKey");
        ResponseEntity<AesCryptoWrapper> res = aesCryptoRest.encrypt(req);
        assertEquals(HttpStatus.OK, res.getStatusCode());
        assertNotNull(res.getBody());
        assertNotNull(res.getBody().getResult());
    }

    @Test
    @WithMockUser(username = "lecturer_user", roles = {"LECTURER"})
    void testSecurity_Encrypt_LecturerAllowed() {
        AesCryptoWrapper req = new AesCryptoWrapper("Đề thi cuối kỳ bảo mật");
        ResponseEntity<AesCryptoWrapper> res = aesCryptoRest.encrypt(req);
        assertEquals(HttpStatus.OK, res.getStatusCode());
        assertNotNull(res.getBody());
        assertNotNull(res.getBody().getResult());
    }

    @Test
    @WithMockUser(username = "admin_user", roles = {"ADMIN"})
    void testSecurity_Encrypt_AdminAllowed() {
        AesCryptoWrapper req = new AesCryptoWrapper("Cấu hình hệ thống bí mật");
        ResponseEntity<AesCryptoWrapper> res = aesCryptoRest.encrypt(req);
        assertEquals(HttpStatus.OK, res.getStatusCode());
        assertNotNull(res.getBody());
        assertNotNull(res.getBody().getResult());
    }

    @Test
    @WithMockUser(username = "student_user", roles = {"STUDENT"})
    void testSecurity_Decrypt_StudentAllowed() {
        String cipher = AesUtil.encrypt("Thong tin sinh vien", "key");
        AesCryptoWrapper req = new AesCryptoWrapper(cipher, "key");
        ResponseEntity<AesCryptoWrapper> res = aesCryptoRest.decrypt(req);
        assertEquals(HttpStatus.OK, res.getStatusCode());
        assertEquals("Thong tin sinh vien", res.getBody().getResult());
    }

    @Test
    @WithMockUser(username = "admin_user", roles = {"ADMIN"})
    void testSecurity_GenerateKey_AdminAllowed() {
        ResponseEntity<String> res = aesCryptoRest.generateKey(128);
        assertEquals(HttpStatus.OK, res.getStatusCode());
        assertNotNull(res.getBody());
    }

    @Test
    @WithMockUser(username = "student_user", roles = {"STUDENT"})
    void testSecurity_GenerateKey_StudentForbidden() {
        assertThrows(Exception.class, () -> aesCryptoRest.generateKey(128));
    }

    @Test
    @WithMockUser(username = "lecturer_user", roles = {"LECTURER"})
    void testSecurity_GenerateKey_LecturerForbidden() {
        assertThrows(Exception.class, () -> aesCryptoRest.generateKey(256));
    }

    // ==========================================
    // 4. CONTROLLER EDGE CASES & EXCEPTION HANDLING
    // ==========================================

    @Test
    void testAesCryptoRestImpl_DirectUnitTests() {
        AesCryptoRestImpl impl = new AesCryptoRestImpl();

        // Encrypt with null request or null data
        ResponseEntity<AesCryptoWrapper> resNullReq = impl.encrypt(null);
        assertEquals(HttpStatus.BAD_REQUEST, resNullReq.getStatusCode());

        ResponseEntity<AesCryptoWrapper> resNullData = impl.encrypt(new AesCryptoWrapper(null));
        assertEquals(HttpStatus.BAD_REQUEST, resNullData.getStatusCode());

        // Decrypt with null request or null data
        ResponseEntity<AesCryptoWrapper> resDecNullReq = impl.decrypt(null);
        assertEquals(HttpStatus.BAD_REQUEST, resDecNullReq.getStatusCode());

        ResponseEntity<AesCryptoWrapper> resDecNullData = impl.decrypt(new AesCryptoWrapper(null));
        assertEquals(HttpStatus.BAD_REQUEST, resDecNullData.getStatusCode());

        // Invalid keySize
        ResponseEntity<String> resBadKeySize = impl.generateKey(512);
        assertEquals(HttpStatus.BAD_REQUEST, resBadKeySize.getStatusCode());

        ResponseEntity<String> resKey192 = impl.generateKey(192);
        assertEquals(HttpStatus.OK, resKey192.getStatusCode());

        // Error handling inside encrypt / decrypt
        AesCryptoWrapper invalidDec = new AesCryptoWrapper("InvalidCipherData", "key");
        assertThrows(Exception.class, () -> impl.decrypt(invalidDec));
    }

    @Autowired
    private com.example.jiraiya.rest.SwaggerDocsRest swaggerDocsController;

    @Test
    void testSwaggerDocsController() {
        ResponseEntity<org.springframework.core.io.Resource> response = swaggerDocsController.getSwaggerJson();
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().exists());
    }
}
