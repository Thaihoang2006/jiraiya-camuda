package com.example.jiraiya;

import com.example.jiraiya.converter.CDRContentConverter;
import com.example.jiraiya.converter.ClassInfoConverter;
import com.example.jiraiya.converter.StudentConverter;
import com.example.jiraiya.converter.UserConverter;
import com.example.jiraiya.entity.CDRContent;
import com.example.jiraiya.entity.ClassInfo;
import com.example.jiraiya.entity.Department;
import com.example.jiraiya.entity.Student;
import com.example.jiraiya.entity.User;
import com.example.jiraiya.wrapper.CDRContentWrapper;
import com.example.jiraiya.wrapper.ClassInfoWrapper;
import com.example.jiraiya.wrapper.StudentWrapper;
import com.example.jiraiya.wrapper.UserWrapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Kiểm thử toàn diện 100% cho toàn bộ package converter và wrapper mới.
 */
public class ConverterTest {

    private ClassInfoConverter classInfoConverter;
    private CDRContentConverter cdrContentConverter;
    private StudentConverter studentConverter;
    private UserConverter userConverter;

    @BeforeEach
    void setUp() {
        classInfoConverter = new ClassInfoConverter();
        cdrContentConverter = new CDRContentConverter();
        studentConverter = new StudentConverter();
        userConverter = new UserConverter();
    }

    // =========================================================
    // 1. CLASS INFO CONVERTER TESTS
    // =========================================================

    @Test
    void testClassInfoConverter_toEntity_and_toWrapper() {
        ClassInfoWrapper wrapper = new ClassInfoWrapper();
        wrapper.setId("CI-001");
        wrapper.setAppId("APP-100");
        wrapper.setName("Lập trình nâng cao");
        wrapper.setSoftwareType("Desktop");
        wrapper.setDomain("CNTT");
        wrapper.setTargetOperator("Tất cả");
        wrapper.setReview("Tốt");
        wrapper.setReviewCount(50);
        wrapper.setInstallationCount(200);
        wrapper.setIconPath("/icons/app.png");
        wrapper.setTemplateDetailId("TMP-01");

        // toEntity (mới)
        ClassInfo entity = classInfoConverter.toEntity(wrapper);
        assertNotNull(entity);
        assertEquals("CI-001", entity.getId());
        assertEquals("APP-100", entity.getAppId());
        assertEquals("Lập trình nâng cao", entity.getName());
        assertEquals("Desktop", entity.getSoftwareType());
        assertEquals("CNTT", entity.getDomain());
        assertEquals("Tất cả", entity.getTargetOperator());
        assertEquals("Tốt", entity.getReview());
        assertEquals(50, entity.getReviewCount());
        assertEquals(200, entity.getInstallationCount());
        assertEquals("/icons/app.png", entity.getIconPath());
        assertEquals("TMP-01", entity.getTemplateDetailId());

        // toEntity (cập nhật existing)
        ClassInfo existing = new ClassInfo();
        ClassInfo updated = classInfoConverter.toEntity(wrapper, existing);
        assertSame(existing, updated);
        assertEquals("CI-001", updated.getId());

        // toWrapper
        ClassInfoWrapper newWrapper = classInfoConverter.toWrapper(entity);
        assertNotNull(newWrapper);
        assertEquals(entity.getId(), newWrapper.getId());
        assertEquals(entity.getName(), newWrapper.getName());
        assertEquals(entity.getDomain(), newWrapper.getDomain());
    }

    @Test
    void testClassInfoConverter_NullAndLists() {
        assertNull(classInfoConverter.toEntity(null));
        assertNull(classInfoConverter.toWrapper(null));
        assertNull(classInfoConverter.toEntity(null, null));
        ClassInfo existing = new ClassInfo();
        assertSame(existing, classInfoConverter.toEntity(null, existing));
        assertNotNull(classInfoConverter.toEntity(new ClassInfoWrapper("Test", "CNTT"), null));

        // Lists
        assertTrue(classInfoConverter.toWrapperList(null).isEmpty());
        assertTrue(classInfoConverter.toEntityList(null).isEmpty());

        ClassInfo ci = new ClassInfo();
        ci.setName("Lớp 1");
        List<ClassInfoWrapper> wrappers = classInfoConverter.toWrapperList(Arrays.asList(ci, null));
        assertEquals(1, wrappers.size());
        assertEquals("Lớp 1", wrappers.get(0).getName());

        ClassInfoWrapper cw = new ClassInfoWrapper("Lớp 2", "DTVT");
        List<ClassInfo> entities = classInfoConverter.toEntityList(Arrays.asList(cw, null));
        assertEquals(1, entities.size());
        assertEquals("Lớp 2", entities.get(0).getName());
    }

    // =========================================================
    // 2. CDR CONTENT CONVERTER TESTS
    // =========================================================

    @Test
    void testCDRContentConverter_toEntity_and_toWrapper() {
        CDRContentWrapper wrapper = new CDRContentWrapper("CĐR 1.1", "Khả năng phân tích");
        wrapper.setId("CDR-10");
        wrapper.setEvaluationCode("EVAL-A");
        wrapper.setLevelCode("L3");
        wrapper.setObjectInfoId("OBJ-99");

        CDRContent entity = cdrContentConverter.toEntity(wrapper);
        assertNotNull(entity);
        assertEquals("CDR-10", entity.getId());
        assertEquals("CĐR 1.1", entity.getCdrName());
        assertEquals("Khả năng phân tích", entity.getContent());
        assertEquals("EVAL-A", entity.getEvaluationCode());
        assertEquals("L3", entity.getLevelCode());
        assertEquals("OBJ-99", entity.getObjectInfoId());

        // toEntity with existing
        CDRContent existing = new CDRContent();
        CDRContent updated = cdrContentConverter.toEntity(wrapper, existing);
        assertSame(existing, updated);
        assertEquals("CĐR 1.1", updated.getCdrName());

        // toWrapper
        CDRContentWrapper newWrapper = cdrContentConverter.toWrapper(entity);
        assertNotNull(newWrapper);
        assertEquals("CDR-10", newWrapper.getId());
        assertEquals("CĐR 1.1", newWrapper.getCdrName());
    }

    @Test
    void testCDRContentConverter_NullAndLists() {
        assertNull(cdrContentConverter.toEntity(null));
        assertNull(cdrContentConverter.toWrapper(null));
        assertNull(cdrContentConverter.toEntity(null, null));
        CDRContent existing = new CDRContent();
        assertSame(existing, cdrContentConverter.toEntity(null, existing));
        assertNotNull(cdrContentConverter.toEntity(new CDRContentWrapper("CĐR", "Nội dung"), null));

        assertTrue(cdrContentConverter.toWrapperList(null).isEmpty());
        assertTrue(cdrContentConverter.toEntityList(null).isEmpty());

        CDRContent cdr = new CDRContent();
        cdr.setCdrName("CĐR A");
        List<CDRContentWrapper> wrappers = cdrContentConverter.toWrapperList(Arrays.asList(cdr, null));
        assertEquals(1, wrappers.size());

        CDRContentWrapper cw = new CDRContentWrapper("CĐR B", "Mô tả B");
        List<CDRContent> entities = cdrContentConverter.toEntityList(Arrays.asList(cw, null));
        assertEquals(1, entities.size());
    }

    // =========================================================
    // 3. STUDENT CONVERTER & WRAPPER TESTS
    // =========================================================

    @Test
    void testStudentConverter_toEntity_and_toWrapper() {
        StudentWrapper wrapper = new StudentWrapper(10L, "Trần Văn B", LocalDate.of(2003, 8, 20), "tranb@vju.edu.vn", 1L, "Khoa CNTT");

        Student entity = studentConverter.toEntity(wrapper);
        assertNotNull(entity);
        assertEquals(10L, entity.getStudentId());
        assertEquals("Trần Văn B", entity.getStudentName());
        assertEquals(LocalDate.of(2003, 8, 20), entity.getDob());
        assertEquals("tranb@vju.edu.vn", entity.getEmail());
        assertNotNull(entity.getDepartment());
        assertEquals(1L, entity.getDepartment().getDepartmentId());
        assertEquals("Khoa CNTT", entity.getDepartment().getDepartmentName());

        // Existing entity update
        Student existing = new Student();
        Student updated = studentConverter.toEntity(wrapper, existing);
        assertSame(existing, updated);
        assertEquals("Trần Văn B", updated.getStudentName());

        // toWrapper
        StudentWrapper newWrapper = studentConverter.toWrapper(entity);
        assertNotNull(newWrapper);
        assertEquals(10L, newWrapper.getStudentId());
        assertEquals("Trần Văn B", newWrapper.getStudentName());
        assertEquals("Khoa CNTT", newWrapper.getDepartmentName());

        // Entity without department
        Student noDeptStudent = new Student();
        noDeptStudent.setStudentId(20L);
        StudentWrapper noDeptWrapper = studentConverter.toWrapper(noDeptStudent);
        assertNull(noDeptWrapper.getDepartmentName());
    }

    @Test
    void testStudentConverter_NullAndLists() {
        assertNull(studentConverter.toEntity(null));
        assertNull(studentConverter.toWrapper(null));
        assertNull(studentConverter.toEntity(null, null));
        Student existing = new Student();
        assertSame(existing, studentConverter.toEntity(null, existing));
        assertNotNull(studentConverter.toEntity(new StudentWrapper(), null));

        assertTrue(studentConverter.toWrapperList(null).isEmpty());
        assertTrue(studentConverter.toEntityList(null).isEmpty());

        Student s = new Student();
        s.setStudentName("Nguyen C");
        List<StudentWrapper> wrappers = studentConverter.toWrapperList(Arrays.asList(s, null));
        assertEquals(1, wrappers.size());

        StudentWrapper sw = new StudentWrapper(null, "Le D", null, null, null, null);
        List<Student> entities = studentConverter.toEntityList(Arrays.asList(sw, null));
        assertEquals(1, entities.size());
    }

    // =========================================================
    // 4. USER CONVERTER & WRAPPER TESTS
    // =========================================================

    @Test
    void testUserConverter_toEntity_and_toWrapper() {
        UserWrapper wrapper = new UserWrapper(1L, "Admin User", "admin@vju.vn");

        User entity = userConverter.toEntity(wrapper);
        assertNotNull(entity);
        assertEquals(1L, entity.getId());
        assertEquals("Admin User", entity.getName());
        assertEquals("admin@vju.vn", entity.getEmail());

        // Existing update
        User existing = new User();
        User updated = userConverter.toEntity(wrapper, existing);
        assertSame(existing, updated);
        assertEquals("Admin User", updated.getName());

        // toWrapper
        UserWrapper newWrapper = userConverter.toWrapper(entity);
        assertNotNull(newWrapper);
        assertEquals(1L, newWrapper.getId());
        assertEquals("Admin User", newWrapper.getName());
        assertEquals("admin@vju.vn", newWrapper.getEmail());
    }

    @Test
    void testUserConverter_NullAndLists() {
        assertNull(userConverter.toEntity(null));
        assertNull(userConverter.toWrapper(null));
        assertNull(userConverter.toEntity(null, null));
        User existing = new User();
        assertSame(existing, userConverter.toEntity(null, existing));
        assertNotNull(userConverter.toEntity(new UserWrapper(), null));

        assertTrue(userConverter.toWrapperList(null).isEmpty());
        assertTrue(userConverter.toEntityList(null).isEmpty());

        User u = new User("User A", "a@test.com");
        List<UserWrapper> wrappers = userConverter.toWrapperList(Arrays.asList(u, null));
        assertEquals(1, wrappers.size());

        UserWrapper uw = new UserWrapper(2L, "User B", "b@test.com");
        List<User> entities = userConverter.toEntityList(Arrays.asList(uw, null));
        assertEquals(1, entities.size());
    }

    // =========================================================
    // 5. STUDENT & USER WRAPPER GETTER / SETTER COVERAGE
    // =========================================================

    @Test
    void testWrappersGetterSetter() {
        StudentWrapper sw = new StudentWrapper();
        sw.setStudentId(99L);
        sw.setStudentName("Test Name");
        sw.setDob(LocalDate.of(2004, 1, 1));
        sw.setEmail("test@email.com");
        sw.setDepartmentId(5L);
        sw.setDepartmentName("ATTT");

        assertEquals(99L, sw.getStudentId());
        assertEquals("Test Name", sw.getStudentName());
        assertEquals(LocalDate.of(2004, 1, 1), sw.getDob());
        assertEquals("test@email.com", sw.getEmail());
        assertEquals(5L, sw.getDepartmentId());
        assertEquals("ATTT", sw.getDepartmentName());

        UserWrapper uw = new UserWrapper();
        uw.setId(100L);
        uw.setName("Name");
        uw.setEmail("email@test.com");
        assertEquals(100L, uw.getId());
        assertEquals("Name", uw.getName());
        assertEquals("email@test.com", uw.getEmail());
    }
}
