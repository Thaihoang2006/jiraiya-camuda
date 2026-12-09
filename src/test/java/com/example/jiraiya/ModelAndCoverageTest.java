package com.example.jiraiya;

import com.example.jiraiya.rest.HomeRest;
import com.example.jiraiya.entity.*;
import com.example.jiraiya.exception.BusinessException;
import com.example.jiraiya.exception.ValidationException;
import com.example.jiraiya.wrapper.CDRContentWrapper;
import com.example.jiraiya.wrapper.ClassInfoWrapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Date;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
public class ModelAndCoverageTest {

    @Autowired
    private HomeRest homeController;

    @Test
    void testHomeController() {
        String html = homeController.home();
        assertNotNull(html);
        assertTrue(html.contains("TeamFlow"));
        String rbacHtml = homeController.rbacDemoPage();
        assertNotNull(rbacHtml);
        assertTrue(rbacHtml.contains("Spring Security"));
    }

    @Test
    void testExceptions() {
        BusinessException be1 = new BusinessException("Business error");
        assertEquals("Business error", be1.getMessage());

        BusinessException be2 = new BusinessException("Business error with cause", new RuntimeException("cause"));
        assertEquals("Business error with cause", be2.getMessage());
        assertNotNull(be2.getCause());

        ValidationException ve1 = new ValidationException("Validation error");
        assertEquals("Validation error", ve1.getMessage());

        ValidationException ve2 = new ValidationException("Validation error with cause", new RuntimeException("cause"));
        assertEquals("Validation error with cause", ve2.getMessage());
        assertNotNull(ve2.getCause());
    }

    @Test
    void testClassInfoEntity() {
        ClassInfo c = new ClassInfo();
        Date now = new Date();

        c.setId("CI_01");
        c.setAppId("APP_01");
        c.setName("Lớp KTPM");
        c.setSoftwareType("Web");
        c.setDomain("CNTT");
        c.setTargetOperator("Operator");
        c.setReview("Good");
        c.setReviewCount(10);
        c.setInstallationCount(500);
        c.setIconPath("/icons/test.png");
        c.setTemplateDetailId("TMPL_01");
        c.setDeleted(false);
        c.setCreatedTime(now);
        c.setModifiedTime(now);

        assertEquals("CI_01", c.getId());
        assertEquals("APP_01", c.getAppId());
        assertEquals("Lớp KTPM", c.getName());
        assertEquals("Web", c.getSoftwareType());
        assertEquals("CNTT", c.getDomain());
        assertEquals("Operator", c.getTargetOperator());
        assertEquals("Good", c.getReview());
        assertEquals(10, c.getReviewCount());
        assertEquals(500, c.getInstallationCount());
        assertEquals("/icons/test.png", c.getIconPath());
        assertEquals("TMPL_01", c.getTemplateDetailId());
        assertFalse(c.getDeleted());
        assertEquals(now, c.getCreatedTime());
        assertEquals(now, c.getModifiedTime());

        // Test lifecycle hooks via reflection / methods
        ClassInfo newC = new ClassInfo();
        try {
            var mCreate = ClassInfo.class.getDeclaredMethod("onCreate");
            mCreate.setAccessible(true);
            mCreate.invoke(newC);
            assertNotNull(newC.getId());
            assertNotNull(newC.getCreatedTime());
            assertFalse(newC.getDeleted());

            var mUpdate = ClassInfo.class.getDeclaredMethod("onUpdate");
            mUpdate.setAccessible(true);
            mUpdate.invoke(newC);
            assertNotNull(newC.getModifiedTime());
        } catch (Exception e) {
            fail(e);
        }
    }

    @Test
    void testCDRContentEntity() {
        CDRContent c = new CDRContent("CĐR1", "Nội dung chuẩn đầu ra 1", "OBJ_01");
        Date now = new Date();

        c.setId("CDR_01");
        c.setCdrName("CĐR1_EDIT");
        c.setContent("Nội dung mới");
        c.setEvaluationCode("EVAL_01");
        c.setLevelCode("BLOOM_2");
        c.setObjectInfoId("OBJ_02");
        c.setDeleted(true);
        c.setCreationTime(now);
        c.setModificationTime(now);

        assertEquals("CDR_01", c.getId());
        assertEquals("CĐR1_EDIT", c.getCdrName());
        assertEquals("Nội dung mới", c.getContent());
        assertEquals("EVAL_01", c.getEvaluationCode());
        assertEquals("BLOOM_2", c.getLevelCode());
        assertEquals("OBJ_02", c.getObjectInfoId());
        assertTrue(c.getDeleted());
        assertEquals(now, c.getCreationTime());
        assertEquals(now, c.getModificationTime());
        assertNotNull(c.toString());

        CDRContent newC = new CDRContent();
        try {
            var mCreate = CDRContent.class.getDeclaredMethod("onCreate");
            mCreate.setAccessible(true);
            mCreate.invoke(newC);
            assertNotNull(newC.getId());
            assertNotNull(newC.getCreationTime());

            var mUpdate = CDRContent.class.getDeclaredMethod("onUpdate");
            mUpdate.setAccessible(true);
            mUpdate.invoke(newC);
            assertNotNull(newC.getModificationTime());
        } catch (Exception e) {
            fail(e);
        }
    }

    @Test
    void testDocumentEntity() {
        Document d = new Document("APP_01", "Tailieu.pdf", "/docs/test.pdf", "Nguyen Van A");
        Date now = new Date();

        d.setId("DOC_01");
        d.setAppId("APP_02");
        d.setName("Tailieu2.pdf");
        d.setPath("/docs/test2.pdf");
        d.setOwner("Tran Van B");
        d.setVersion(2.0);
        d.setDeleted(false);
        d.setActive(true);
        d.setCreationTime(now);
        d.setModificationTime(now);

        assertEquals("DOC_01", d.getId());
        assertEquals("APP_02", d.getAppId());
        assertEquals("Tailieu2.pdf", d.getName());
        assertEquals("/docs/test2.pdf", d.getPath());
        assertEquals("Tran Van B", d.getOwner());
        assertEquals(2.0, d.getVersion());
        assertFalse(d.getDeleted());
        assertTrue(d.getActive());
        assertEquals(now, d.getCreationTime());
        assertEquals(now, d.getModificationTime());

        Document newD = new Document();
        try {
            var mCreate = Document.class.getDeclaredMethod("onCreate");
            mCreate.setAccessible(true);
            mCreate.invoke(newD);
            assertNotNull(newD.getId());
            assertTrue(newD.getActive());
            assertFalse(newD.getDeleted());
            assertEquals(1.0, newD.getVersion());

            var mPersist = Document.class.getDeclaredMethod("onPersist");
            mPersist.setAccessible(true);
            mPersist.invoke(newD);
            assertNotNull(newD.getModificationTime());
        } catch (Exception e) {
            fail(e);
        }
    }

    @Test
    void testDepartmentEntity() {
        Department dept = new Department();
        LocalDateTime now = LocalDateTime.now();

        dept.setDepartmentId(100L);
        dept.setDepartmentCode("CNTT");
        dept.setDepartmentName("Công nghệ thông tin");
        dept.setDescription("Khoa CNTT");
        dept.setCreatedAt(now);
        dept.setUpdatedAt(now);

        assertEquals(100L, dept.getDepartmentId());
        assertEquals("CNTT", dept.getDepartmentCode());
        assertEquals("Công nghệ thông tin", dept.getDepartmentName());
        assertEquals("Khoa CNTT", dept.getDescription());
        assertEquals(now, dept.getCreatedAt());
        assertEquals(now, dept.getUpdatedAt());
    }

    @Test
    void testStudentEntity() {
        Student s = new Student();
        Department d = new Department();
        LocalDate dob = LocalDate.of(2003, 5, 20);
        LocalDateTime now = LocalDateTime.now();

        s.setStudentId(200L);
        s.setStudentName("Nguyen Van C");
        s.setDob(dob);
        s.setEmail("c@gmail.com");
        s.setDepartment(d);
        s.setCreatedAt(now);
        s.setUpdatedAt(now);

        assertEquals(200L, s.getStudentId());
        assertEquals("Nguyen Van C", s.getStudentName());
        assertEquals(dob, s.getDob());
        assertEquals("c@gmail.com", s.getEmail());
        assertEquals(d, s.getDepartment());
        assertEquals(now, s.getCreatedAt());
        assertEquals(now, s.getUpdatedAt());
    }

    @Test
    void testUserEntity() {
        User u = new User("User A", "usera@example.com");
        u.setId(300L);
        u.setName("User B");
        u.setEmail("userb@example.com");

        assertEquals(300L, u.getId());
        assertEquals("User B", u.getName());
        assertEquals("userb@example.com", u.getEmail());
    }

    @Test
    void testWrappers() {
        ClassInfoWrapper cw = new ClassInfoWrapper("Lớp Test", "CNTT");
        cw.setId("WRAP_01");
        cw.setAppId("APP_WRAP");
        cw.setName("Lớp Test Edited");
        cw.setDomain("DTVT");
        cw.setSoftwareType("Mobile");
        cw.setTargetOperator("Operator");
        cw.setReview("Review");
        cw.setReviewCount(15);
        cw.setInstallationCount(300);
        cw.setIconPath("/icon.png");
        cw.setTemplateDetailId("TMPL_WRAP");

        assertEquals("WRAP_01", cw.getId());
        assertEquals("APP_WRAP", cw.getAppId());
        assertEquals("Lớp Test Edited", cw.getName());
        assertEquals("DTVT", cw.getDomain());
        assertEquals("Mobile", cw.getSoftwareType());
        assertEquals("Operator", cw.getTargetOperator());
        assertEquals("Review", cw.getReview());
        assertEquals(15, cw.getReviewCount());
        assertEquals(300, cw.getInstallationCount());
        assertEquals("/icon.png", cw.getIconPath());
        assertEquals("TMPL_WRAP", cw.getTemplateDetailId());

        CDRContentWrapper cdrw = new CDRContentWrapper("CĐR Wrap", "Noi dung wrap");
        cdrw.setId("CDRW_01");
        cdrw.setCdrName("CĐR Wrap 2");
        cdrw.setContent("Noi dung wrap 2");
        cdrw.setEvaluationCode("EVAL_W");
        cdrw.setLevelCode("BLOOM_4");
        cdrw.setObjectInfoId("OBJ_W");

        assertEquals("CDRW_01", cdrw.getId());
        assertEquals("CĐR Wrap 2", cdrw.getCdrName());
        assertEquals("Noi dung wrap 2", cdrw.getContent());
        assertEquals("EVAL_W", cdrw.getEvaluationCode());
        assertEquals("BLOOM_4", cdrw.getLevelCode());
        assertEquals("OBJ_W", cdrw.getObjectInfoId());
        assertNotNull(cdrw.toString());
    }
}
