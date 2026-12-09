package com.example.jiraiya;

import com.example.jiraiya.rest.ClassInfoRest;
import com.example.jiraiya.entity.ClassInfo;
import com.example.jiraiya.wrapper.ClassInfoWrapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authorization.AuthorizationDeniedException;
import org.springframework.security.test.context.support.WithMockUser;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Kiểm thử Phân quyền (Role-Based Access Control) cho module ClassInfo theo chuẩn @PreAuthorize:
 * 1. ROLE_ADMIN: Toàn quyền (Tạo, Sửa, Xóa).
 * 2. ROLE_LECTURER: Quyền giảng viên (Tạo, Sửa lớp; KHÔNG ĐƯỢC XÓA lớp).
 * 3. ROLE_STUDENT: Quyền sinh viên (Chỉ ĐỌC/XEM; KHÔNG ĐƯỢC Tạo, Sửa, Xóa).
 */
@SpringBootTest
public class ClassInfoSecurityTest {

    @Autowired
    private ClassInfoRest classInfoRest;

    @Autowired
    private com.example.jiraiya.service.ClassInfoService classInfoService;

    // 1. ADMIN được phép tạo lớp học mới -> Thành công
    @Test
    @WithMockUser(username = "admin_user", roles = {"ADMIN"})
    void createClassInfo_AsAdmin_Success() {
        ClassInfoWrapper wrapper = new ClassInfoWrapper("Lớp Lập trình Web - Admin", "CNTT");
        ResponseEntity<ClassInfo> response = classInfoRest.createClassInfo(wrapper);
        assertNotNull(response);
        assertNotNull(response.getBody());
        assertEquals("Lớp Lập trình Web - Admin", response.getBody().getName());
    }

    // 2. GIẢNG VIÊN (LECTURER) được phép tạo lớp học -> Thành công
    @Test
    @WithMockUser(username = "lecturer_user", roles = {"LECTURER"})
    void createClassInfo_AsLecturer_Success() {
        ClassInfoWrapper wrapper = new ClassInfoWrapper("Lớp Cơ sở dữ liệu - Giảng viên", "CNTT");
        ResponseEntity<ClassInfo> response = classInfoRest.createClassInfo(wrapper);
        assertNotNull(response);
        assertNotNull(response.getBody());
        assertEquals("Lớp Cơ sở dữ liệu - Giảng viên", response.getBody().getName());
    }

    // 3. SINH VIÊN (STUDENT) cố tình tạo lớp học -> BỊ CHẶN (Ném AccessDeniedException)
    @Test
    @WithMockUser(username = "student_user", roles = {"STUDENT"})
    void createClassInfo_AsStudent_Forbidden() {
        ClassInfoWrapper wrapper = new ClassInfoWrapper("Lớp Hack", "CNTT");
        assertThrows(Exception.class, () -> {
            classInfoRest.createClassInfo(wrapper);
        }, "Sinh viên không có quyền tạo lớp học!");
    }

    // 4. ADMIN có quyền xóa lớp học -> Thành công
    @Test
    @WithMockUser(username = "admin_user", roles = {"ADMIN"})
    void deleteClassInfo_AsAdmin_Success() {
        ClassInfoWrapper wrapper = new ClassInfoWrapper("Lớp Test Xóa", "CNTT");
        ResponseEntity<ClassInfo> created = classInfoRest.createClassInfo(wrapper);
        String id = created.getBody().getId();

        ResponseEntity<String> response = classInfoRest.deleteClassInfo(id);
        assertNotNull(response);
        assertEquals(200, response.getStatusCode().value());
    }

    // 5. GIẢNG VIÊN (LECTURER) cố tình xóa lớp học -> BỊ CHẶN (Chỉ ADMIN mới được xóa)
    @Test
    @WithMockUser(username = "lecturer_user", roles = {"LECTURER"})
    void deleteClassInfo_AsLecturer_Forbidden() {
        assertThrows(Exception.class, () -> {
            classInfoRest.deleteClassInfo("some-id-to-delete");
        }, "Giảng viên không được phép xóa lớp học!");
    }

    // 6. SINH VIÊN (STUDENT) được phép xem danh sách lớp học -> Thành công
    @Test
    @WithMockUser(username = "student_user", roles = {"STUDENT"})
    void getAllClassInfo_AsStudent_Success() {
        ResponseEntity<List<ClassInfo>> response = classInfoRest.getAllClassInfo();
        assertNotNull(response);
        assertNotNull(response.getBody());
    }

    // 7. CẬP NHẬT LỚP HỌC (ADMIN / LECTURER)
    @Test
    @WithMockUser(username = "admin_user", roles = {"ADMIN"})
    void updateClassInfo_AsAdmin_Success() {
        ClassInfoWrapper createWrapper = new ClassInfoWrapper("Lớp Ban Đầu", "CNTT");
        ResponseEntity<ClassInfo> created = classInfoRest.createClassInfo(createWrapper);
        String id = created.getBody().getId();

        ClassInfoWrapper updateWrapper = new ClassInfoWrapper("Lớp Sau Update", "CNTT_UPDATE");
        updateWrapper.setId(id);
        ResponseEntity<ClassInfo> updated = classInfoRest.updateClassInfo(updateWrapper);
        assertNotNull(updated);
        assertEquals("Lớp Sau Update", updated.getBody().getName());
    }

    // 8. LẤY THEO ID VÀ LẤY THEO TÊN (STUDENT)
    @Test
    @WithMockUser(username = "student_user", roles = {"STUDENT"})
    void getByIdAndByName_AsStudent_Success() {
        ClassInfoWrapper wrapper = new ClassInfoWrapper("Lớp Tìm Kiếm Test", "KINH_TE");
        ClassInfo created = classInfoService.create(wrapper);
        String id = created.getId();

        ResponseEntity<ClassInfo> byId = classInfoRest.getClassInfoById(id);
        assertNotNull(byId);
        assertEquals(200, byId.getStatusCode().value());

        ResponseEntity<ClassInfo> byName = classInfoRest.getClassInfoByName("Lớp Tìm Kiếm Test");
        assertNotNull(byName);
        assertEquals(200, byName.getStatusCode().value());
    }

    // 9. LẤY THEO DOMAIN VÀ SEARCH (STUDENT)
    @Test
    @WithMockUser(username = "student_user", roles = {"STUDENT"})
    void getByDomainAndSearch_AsStudent_Success() {
        ClassInfoWrapper wrapper = new ClassInfoWrapper("Lớp Domain Test", "DOMAIN_XYZ");
        classInfoService.create(wrapper);

        ResponseEntity<List<ClassInfo>> byDomain = classInfoRest.getClassInfoByDomain("DOMAIN_XYZ");
        assertNotNull(byDomain);
        assertFalse(byDomain.getBody().isEmpty());

        ResponseEntity<List<ClassInfo>> search = classInfoRest.searchClassInfo("Domain Test", 0, 10, "name", "ASC");
        assertNotNull(search);
    }

    // 10. ĐẾM SỐ LƯỢNG (CHỈ ADMIN)
    @Test
    @WithMockUser(username = "admin_user", roles = {"ADMIN"})
    void getCount_AsAdmin_Success() {
        ResponseEntity<Integer> count = classInfoRest.getClassInfoCount("");
        assertNotNull(count);
        assertTrue(count.getBody() >= 0);
    }
}
