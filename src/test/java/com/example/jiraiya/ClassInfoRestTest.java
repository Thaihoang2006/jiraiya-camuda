package com.example.jiraiya;

import com.example.jiraiya.rest.ClassInfoRest;
import com.example.jiraiya.entity.ClassInfo;
import com.example.jiraiya.exception.ValidationException;
import com.example.jiraiya.wrapper.ClassInfoWrapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
@WithMockUser(username = "admin", roles = {"ADMIN"})
public class ClassInfoRestTest {

    @Autowired
    private ClassInfoRest classInfoRest;

    @Test
    void createClassInfo_Success() {
        ClassInfoWrapper wrapper = new ClassInfoWrapper("Lớp REST API Test", "CNTT");
        wrapper.setSoftwareType("Web Application");
        ResponseEntity<ClassInfo> response = classInfoRest.createClassInfo(wrapper);

        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("Lớp REST API Test", response.getBody().getName());
        assertEquals("CNTT", response.getBody().getDomain());
    }

    @Test
    void createClassInfo_NullWrapper_ThrowsException() {
        assertThrows(Exception.class, () -> classInfoRest.createClassInfo(null));
    }

    @Test
    void updateClassInfo_Success() {
        ClassInfoWrapper createWrapper = new ClassInfoWrapper("Lớp Cần Update", "CNTT");
        ClassInfo created = classInfoRest.createClassInfo(createWrapper).getBody();
        assertNotNull(created);

        ClassInfoWrapper updateWrapper = new ClassInfoWrapper("Lớp Đã Update", "CNTT");
        updateWrapper.setId(created.getId());
        updateWrapper.setSoftwareType("Mobile");

        ResponseEntity<ClassInfo> response = classInfoRest.updateClassInfo(updateWrapper);
        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("Lớp Đã Update", response.getBody().getName());
    }

    @Test
    void updateClassInfo_NullOrInvalid_ThrowsException() {
        assertThrows(Exception.class, () -> classInfoRest.updateClassInfo(null));

        ClassInfoWrapper noIdWrapper = new ClassInfoWrapper("Không có ID", "CNTT");
        assertThrows(Exception.class, () -> classInfoRest.updateClassInfo(noIdWrapper));

        ClassInfoWrapper notFoundWrapper = new ClassInfoWrapper("ID Không Tồn Tại", "CNTT");
        notFoundWrapper.setId("non-existent-id-999");
        assertThrows(Exception.class, () -> classInfoRest.updateClassInfo(notFoundWrapper));
    }

    @Test
    void deleteClassInfo_Success() {
        ClassInfoWrapper wrapper = new ClassInfoWrapper("Lớp Sắp Bị Xóa", "CNTT");
        ClassInfo created = classInfoRest.createClassInfo(wrapper).getBody();
        assertNotNull(created);

        ResponseEntity<String> response = classInfoRest.deleteClassInfo(created.getId());
        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("Class Info deleted successfully", response.getBody());
    }

    @Test
    void deleteClassInfo_BlankId_ThrowsException() {
        assertThrows(Exception.class, () -> classInfoRest.deleteClassInfo(""));
    }

    @Test
    void getClassInfoById_Found() {
        ClassInfoWrapper wrapper = new ClassInfoWrapper("Lớp Tìm Theo ID", "DTVT");
        ClassInfo created = classInfoRest.createClassInfo(wrapper).getBody();
        assertNotNull(created);

        ResponseEntity<ClassInfo> response = classInfoRest.getClassInfoById(created.getId());
        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("Lớp Tìm Theo ID", response.getBody().getName());
    }

    @Test
    void getClassInfoById_NotFound() {
        ResponseEntity<ClassInfo> response = classInfoRest.getClassInfoById("id-khong-ton-tai");
        assertNotNull(response);
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
    }

    @Test
    void getClassInfoById_BlankId_ThrowsException() {
        assertThrows(Exception.class, () -> classInfoRest.getClassInfoById(""));
    }

    @Test
    void getClassInfoByName_Found() {
        String uniqueName = "Lớp Unique Name " + System.currentTimeMillis();
        ClassInfoWrapper wrapper = new ClassInfoWrapper(uniqueName, "ATTT");
        classInfoRest.createClassInfo(wrapper);

        ResponseEntity<ClassInfo> response = classInfoRest.getClassInfoByName(uniqueName);
        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals(uniqueName, response.getBody().getName());
    }

    @Test
    void getClassInfoByName_NotFound() {
        ResponseEntity<ClassInfo> response = classInfoRest.getClassInfoByName("Ten Khong He Ton Tai");
        assertNotNull(response);
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
    }

    @Test
    void getClassInfoByName_BlankName_ThrowsException() {
        assertThrows(Exception.class, () -> classInfoRest.getClassInfoByName(""));
    }

    @Test
    void getAllClassInfo_Success() {
        ClassInfoWrapper wrapper = new ClassInfoWrapper("Lớp Trong Danh Sách", "CNTT");
        classInfoRest.createClassInfo(wrapper);

        ResponseEntity<List<ClassInfo>> response = classInfoRest.getAllClassInfo();
        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertFalse(response.getBody().isEmpty());
    }

    @Test
    void getClassInfoByDomain_Success() {
        ClassInfoWrapper wrapper = new ClassInfoWrapper("Lớp Domain KTPM", "KTPM");
        classInfoRest.createClassInfo(wrapper);

        ResponseEntity<List<ClassInfo>> response = classInfoRest.getClassInfoByDomain("KTPM");
        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertFalse(response.getBody().isEmpty());
    }

    @Test
    void searchClassInfo_Success() {
        ClassInfoWrapper wrapper = new ClassInfoWrapper("Lớp Tìm Kiếm Test", "SearchDomain");
        classInfoRest.createClassInfo(wrapper);

        ResponseEntity<List<ClassInfo>> response = classInfoRest.searchClassInfo(
                "Tìm Kiếm", 0, 10, "createdTime", "desc"
        );
        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
    }

    @Test
    void getClassInfoCount_Success() {
        ClassInfoWrapper wrapper = new ClassInfoWrapper("Lớp Đếm Test", "CountDomain");
        classInfoRest.createClassInfo(wrapper);

        ResponseEntity<Integer> response = classInfoRest.getClassInfoCount("Đếm");
        assertNotNull(response);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody() >= 1);
    }
}
