package com.example.jiraiya;

import com.example.jiraiya.dao.ICDRContentDao;
import com.example.jiraiya.entity.CDRContent;
import com.example.jiraiya.exception.ValidationException;
import com.example.jiraiya.service.CDRContentService;
import com.example.jiraiya.wrapper.CDRContentWrapper;
import org.junit.jupiter.api.Test;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
public class CDRContentServiceImplTest {

    private static final Logger logger = LoggerFactory.getLogger(CDRContentServiceImplTest.class);

    @Autowired
    private CDRContentService CDRContentService;

    @Autowired
    private ICDRContentDao cdrContentDao;

    private static final String OBJECT_INFO_ID = "10e6123d-ef43-4159-8e4c-40a7644d1d64";

    // ===================== CREATE =====================

    @Test
    public void createTest() {
        CDRContentWrapper wrapper = new CDRContentWrapper();
        wrapper.setCdrName("CS");
        wrapper.setContent("Học phần này giảng dạy về lập trình hướng đối tượng");
        logger.info("CDRContentWrapper: {}", wrapper);
        CDRContent response = CDRContentService.create(wrapper, OBJECT_INFO_ID);
        logger.info("Response: {}", response);
        assertNotNull(response);
    }

    @Test
    void create_WithEvaluationCode_Success() {
        CDRContentWrapper wrapper = new CDRContentWrapper();
        wrapper.setCdrName("CĐR3");
        wrapper.setContent("Nội dung CĐR3: áp dụng kiến thức khoa học tự nhiên");
        wrapper.setEvaluationCode("EVAL_01");
        wrapper.setLevelCode("BLOOM_3");
        CDRContent response = CDRContentService.create(wrapper, OBJECT_INFO_ID);
        assertNotNull(response);
        assertNotNull(response.getId());
        logger.info("Created: {}", response);
    }

    @Test
    void create_NullWrapper_ThrowsException() {
        assertThrows(ValidationException.class, () -> CDRContentService.create(null, OBJECT_INFO_ID));
    }

    @Test
    void create_NullObjectInfoId_UsesWrapperObjectInfoId() {
        CDRContentWrapper wrapper = new CDRContentWrapper();
        wrapper.setCdrName("CĐR_WRAPPER_OBJ");
        wrapper.setContent("Noi dung tu wrapper");
        wrapper.setObjectInfoId("custom-object-info-id");

        CDRContent response = CDRContentService.create(wrapper, null);
        assertNotNull(response);
        assertEquals("custom-object-info-id", response.getObjectInfoId());
    }

    // ===================== GET LIST =====================

    @Test
    void getCDRContents_DefaultPagination() {
        List<CDRContent> list = CDRContentService.getCDRContents("", 0, 10, "null", "null");
        logger.info("CDRContents count: {}", list.size());
        assertNotNull(list);
    }

    @Test
    void getCDRContents_WithKeyword() {
        List<CDRContent> list = CDRContentService.getCDRContents("lập trình", 0, 10, "null", "null");
        logger.info("CDRContents by keyword: {}", list.size());
        assertNotNull(list);
    }

    @Test
    void getCDRContents_WithPagination() {
        List<CDRContent> page1 = CDRContentService.getCDRContents("", 0, 5, "null", "null");
        List<CDRContent> page2 = CDRContentService.getCDRContents("", 5, 5, "null", "null");
        assertNotNull(page1);
        assertNotNull(page2);
        logger.info("Page1: {}, Page2: {}", page1.size(), page2.size());
    }

    @Test
    void getById_Success() {
        CDRContentWrapper wrapper = new CDRContentWrapper("CDR_TEST_ID", "Noi dung test getById");
        CDRContent created = CDRContentService.create(wrapper, OBJECT_INFO_ID);

        CDRContent found = CDRContentService.getById(created.getId());
        assertNotNull(found);
        assertEquals("CDR_TEST_ID", found.getCdrName());
    }

    @Test
    void getById_NullOrBlank_ThrowsException() {
        assertThrows(ValidationException.class, () -> CDRContentService.getById(null));
        assertThrows(ValidationException.class, () -> CDRContentService.getById(""));
        assertThrows(ValidationException.class, () -> CDRContentService.getById("   "));
    }

    @Test
    void delete_Success() {
        CDRContentWrapper wrapper = new CDRContentWrapper("CDR_DEL", "Noi dung test delete");
        CDRContent created = CDRContentService.create(wrapper, OBJECT_INFO_ID);

        CDRContentService.delete(created.getId());
        CDRContent found = CDRContentService.getById(created.getId());
        assertNotNull(found);
        assertTrue(found.getDeleted());
    }

    @Test
    void delete_NullOrBlank_ThrowsException() {
        assertThrows(ValidationException.class, () -> CDRContentService.delete(null));
        assertThrows(ValidationException.class, () -> CDRContentService.delete(""));
        assertThrows(ValidationException.class, () -> CDRContentService.delete("   "));
    }

    @Test
    void delete_NonExisting_DoesNotThrow() {
        assertDoesNotThrow(() -> CDRContentService.delete("non-existent-id-999"));
    }

    @Test
    void getCount_Success() {
        Integer count = CDRContentService.getCount("");
        assertNotNull(count);
        assertTrue(count >= 0);
    }

    // ===================== DAO EXTRA COVERAGE =====================

    @Test
    void dao_GetByObjectInfoId_Success() {
        CDRContentWrapper wrapper = new CDRContentWrapper("CDR_DAO", "Noi dung DAO test");
        CDRContent created = CDRContentService.create(wrapper, OBJECT_INFO_ID);

        List<CDRContent> list = cdrContentDao.getByObjectInfoId(OBJECT_INFO_ID);
        assertNotNull(list);
        assertFalse(list.isEmpty());

        CDRContent found = cdrContentDao.findByPk(created.getId());
        assertNotNull(found);
    }

    @Test
    void dao_GetCDRContents_WithOrderAndKeyword() {
        List<CDRContent> ascList = cdrContentDao.getCDRContents("lập trình", 0, 5, "cdrName", "asc");
        assertNotNull(ascList);

        List<CDRContent> descList = cdrContentDao.getCDRContents("lập trình", 0, 5, "cdrName", "desc");
        assertNotNull(descList);

        Integer count = cdrContentDao.getCDRContentsCount("lập trình");
        assertNotNull(count);
    }
}
