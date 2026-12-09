package com.example.jiraiya.rest;

import com.example.jiraiya.wrapper.AesCryptoWrapper;
import io.swagger.annotations.*;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * REST Interface định nghĩa API mã hóa và giải mã AES (Baeldung Standard)
 * kèm đầy đủ tài liệu đặc tả Swagger và phân quyền bảo mật Spring Security.
 */
@Api(tags = {"AesCryptoRest"})
@SwaggerDefinition(tags = {@Tag(name = "AesCryptoRest", description = "REST APIs for AES Encryption and Decryption module")})
public interface AesCryptoRest {

    // Mã hóa văn bản với AES/CBC/PKCS5Padding
    @PostMapping("/encrypt")
    @ApiOperation(
            value = "Mã hóa văn bản bằng thuật toán AES/CBC/PKCS5Padding",
            tags = {"encrypt"},
            notes = "Nhận vào chuỗi văn bản gốc (data) và khóa bí mật (secretKey tùy chọn). " +
                    "Hệ thống sinh Vector khởi tạo ngẫu nhiên (IV 16 bytes), mã hóa và trả về chuỗi Base64.",
            authorizations = {@Authorization(value = "default", scopes = {
                    @AuthorizationScope(scope = "ROLE_STUDENT", description = "Student role"),
                    @AuthorizationScope(scope = "ROLE_LECTURER", description = "Lecturer role"),
                    @AuthorizationScope(scope = "ROLE_ADMIN", description = "Admin role")
            })}
    )
    @ApiResponses(value = {
            @ApiResponse(code = 200, message = "Mã hóa thành công", response = AesCryptoWrapper.class),
            @ApiResponse(code = 400, message = "Dữ liệu văn bản cần mã hóa không hợp lệ"),
            @ApiResponse(code = 403, message = "Từ chối truy cập (Access Denied)"),
            @ApiResponse(code = 500, message = "Lỗi trong quá trình mã hóa")
    })
    @PreAuthorize("hasRole('STUDENT') or hasRole('LECTURER') or hasRole('ADMIN')")
    ResponseEntity<AesCryptoWrapper> encrypt(
            @ApiParam(value = "Dữ liệu văn bản và khóa bí mật", required = true)
            @Valid @RequestBody AesCryptoWrapper request);

    // Giải mã chuỗi Base64 về văn bản gốc
    @PostMapping("/decrypt")
    @ApiOperation(
            value = "Giải mã chuỗi Base64 bằng thuật toán AES/CBC/PKCS5Padding",
            tags = {"decrypt"},
            notes = "Nhận vào chuỗi mã hóa Base64 và khóa bí mật tương ứng đã dùng khi mã hóa. " +
                    "Hệ thống tự động trích xuất IV 16 bytes và giải mã về văn bản gốc ban đầu.",
            authorizations = {@Authorization(value = "default", scopes = {
                    @AuthorizationScope(scope = "ROLE_STUDENT", description = "Student role"),
                    @AuthorizationScope(scope = "ROLE_LECTURER", description = "Lecturer role"),
                    @AuthorizationScope(scope = "ROLE_ADMIN", description = "Admin role")
            })}
    )
    @ApiResponses(value = {
            @ApiResponse(code = 200, message = "Giải mã thành công", response = AesCryptoWrapper.class),
            @ApiResponse(code = 400, message = "Dữ liệu hoặc khóa giải mã không hợp lệ"),
            @ApiResponse(code = 403, message = "Từ chối truy cập (Access Denied)"),
            @ApiResponse(code = 500, message = "Lỗi giải mã (Sai khóa hoặc bản mã bị hỏng)")
    })
    @PreAuthorize("hasRole('STUDENT') or hasRole('LECTURER') or hasRole('ADMIN')")
    ResponseEntity<AesCryptoWrapper> decrypt(
            @ApiParam(value = "Dữ liệu chuỗi Base64 và khóa bí mật", required = true)
            @Valid @RequestBody AesCryptoWrapper request);

    // Sinh khóa AES ngẫu nhiên chuẩn KeyGenerator
    @GetMapping("/generate-key")
    @ApiOperation(
            value = "Sinh khóa AES ngẫu nhiên chuẩn KeyGenerator",
            tags = {"generateKey"},
            notes = "Hỗ trợ các kích thước khóa đối xứng: 128 bit, 192 bit, hoặc 256 bit. Chỉ dành cho quản trị viên (ADMIN).",
            authorizations = {@Authorization(value = "default", scopes = {
                    @AuthorizationScope(scope = "ROLE_ADMIN", description = "Admin role")
            })}
    )
    @ApiResponses(value = {
            @ApiResponse(code = 200, message = "Tạo khóa AES thành công (Base64)"),
            @ApiResponse(code = 400, message = "Kích thước khóa không hợp lệ (chỉ hỗ trợ 128, 192, 256)"),
            @ApiResponse(code = 403, message = "Từ chối truy cập (Access Denied)")
    })
    @PreAuthorize("hasRole('ADMIN')")
    ResponseEntity<String> generateKey(
            @ApiParam(value = "Kích thước khóa tính theo bit (128, 192, 256)", defaultValue = "128")
            @RequestParam(defaultValue = "128") int keySize);
}
