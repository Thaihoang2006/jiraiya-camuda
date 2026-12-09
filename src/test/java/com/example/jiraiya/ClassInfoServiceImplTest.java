package com.example.jiraiya;

import com.example.jiraiya.dao.IClassInfoDao;
import com.example.jiraiya.entity.ClassInfo;
import com.example.jiraiya.exception.ValidationException;
import com.example.jiraiya.service.ClassInfoService;
import com.example.jiraiya.wrapper.ClassInfoWrapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
public class ClassInfoServiceImplTest {

    @Autowired
    private ClassInfoService classInfoService;

    @Autowired
    private IClassInfoDao classInfoDao;

    @Test
    void createAndUpdate_Success() {
        ClassInfoWrapper wrapper = new ClassInfoWrapper("Lớp Test Service", "CNTT");
        wrapper.setSoftwareType("Web");
        wrapper.setReview("Tot");
        wrapper.setReviewCount(5);
        wrapper.setInstallationCount(100);

        ClassInfo created = classInfoService.create(wrapper);
        assertNotNull(created);
        assertNotNull(created.getId());

        wrapper.setId(created.getId());
        wrapper.setName("Lớp Test Service (Updated)");
        ClassInfo updated = classInfoService.update(wrapper);

        assertNotNull(updated);
        assertEquals("Lớp Test Service (Updated)", updated.getName());
    }

    @Test
    void create_NullWrapper_ThrowsException() {
        assertThrows(ValidationException.class, () -> classInfoService.create(null));
    }

    @Test
    void update_InvalidWrapper_ThrowsException() {
        assertThrows(ValidationException.class, () -> classInfoService.update(null));

        ClassInfoWrapper noIdWrapper = new ClassInfoWrapper("Không có ID", "CNTT");
        assertThrows(ValidationException.class, () -> classInfoService.update(noIdWrapper));

        ClassInfoWrapper notFoundWrapper = new ClassInfoWrapper("ID Không Tồn Tại", "CNTT");
        notFoundWrapper.setId("non-existent-id-999");
        assertThrows(ValidationException.class, () -> classInfoService.update(notFoundWrapper));
    }

    @Test
    void getByIdAndGetByName_Success() {
        ClassInfoWrapper wrapper = new ClassInfoWrapper("Lớp Toan Roi Rac", "Toan Tin");
        ClassInfo created = classInfoService.create(wrapper);

        ClassInfo foundById = classInfoService.getById(created.getId());
        assertNotNull(foundById);
        assertEquals("Lớp Toan Roi Rac", foundById.getName());

        ClassInfo foundByName = classInfoService.getByName("Lớp Toan Roi Rac");
        assertNotNull(foundByName);
    }

    @Test
    void getById_NullOrBlank_ThrowsException() {
        assertThrows(ValidationException.class, () -> classInfoService.getById(null));
        assertThrows(ValidationException.class, () -> classInfoService.getById(""));
        assertThrows(ValidationException.class, () -> classInfoService.getById("   "));
    }

    @Test
    void getByName_NullOrBlank_ThrowsException() {
        assertThrows(ValidationException.class, () -> classInfoService.getByName(null));
        assertThrows(ValidationException.class, () -> classInfoService.getByName(""));
        assertThrows(ValidationException.class, () -> classInfoService.getByName("   "));
    }

    @Test
    void getByName_NotFound_ReturnsNull() {
        ClassInfo found = classInfoService.getByName("Ten Lop Chac Chan Khong Co 12345");
        assertNull(found);
    }

    @Test
    void getAllAndGetByDomain_Success() {
        ClassInfoWrapper wrapper = new ClassInfoWrapper("Lớp Mang May Tinh", "Mang");
        classInfoService.create(wrapper);

        List<ClassInfo> all = classInfoService.getAll();
        assertNotNull(all);
        assertFalse(all.isEmpty());

        List<ClassInfo> byDomain = classInfoService.getByDomain("Mang");
        assertNotNull(byDomain);
        assertFalse(byDomain.isEmpty());
    }

    @Test
    void searchAndGetCount_Success() {
        ClassInfoWrapper wrapper = new ClassInfoWrapper("Lớp Kien Truc May Tinh", "Phan Cung");
        classInfoService.create(wrapper);

        List<ClassInfo> searchResults = classInfoService.search("Kien Truc", 0, 10, "createdTime", "desc");
        assertNotNull(searchResults);

        List<ClassInfo> searchNullQuery = classInfoService.search(null, null, null, null, "asc");
        assertNotNull(searchNullQuery);

        Integer count = classInfoService.getCount("Kien Truc");
        assertNotNull(count);
        assertTrue(count >= 1);

        Integer countNull = classInfoService.getCount(null);
        assertNotNull(countNull);
    }

    @Test
    void delete_Success() {
        ClassInfoWrapper wrapper = new ClassInfoWrapper("Lớp Can Xoa", "CNTT");
        ClassInfo created = classInfoService.create(wrapper);

        classInfoService.delete(created.getId());
        ClassInfo found = classInfoService.getById(created.getId());
        assertNotNull(found);
        assertTrue(found.getDeleted());
    }

    @Test
    void delete_NullOrBlank_ThrowsException() {
        assertThrows(ValidationException.class, () -> classInfoService.delete(null));
        assertThrows(ValidationException.class, () -> classInfoService.delete(""));
        assertThrows(ValidationException.class, () -> classInfoService.delete("   "));
    }

    @Test
    void delete_NonExisting_DoesNotThrow() {
        assertDoesNotThrow(() -> classInfoService.delete("non-existent-id-999"));
    }

    @Test
    void dao_DirectDelete_Success() {
        ClassInfoWrapper wrapper = new ClassInfoWrapper("Lớp DAO Delete", "CNTT");
        ClassInfo created = classInfoService.create(wrapper);

        classInfoDao.delete(created.getId());
        ClassInfo found = classInfoDao.getById(created.getId());
        assertNull(found);
    }
}
