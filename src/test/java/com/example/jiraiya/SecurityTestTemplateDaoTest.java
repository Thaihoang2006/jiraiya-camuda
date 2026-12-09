package com.example.jiraiya;

import com.example.jiraiya.dao.ISecurityTestTemplateDao;
import com.example.jiraiya.entity.SecurityTestTemplate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
public class SecurityTestTemplateDaoTest {

    @Autowired
    private ISecurityTestTemplateDao securityTestTemplateDao;

    @BeforeEach
    void setUp() {
        SecurityTestTemplate t1 = new SecurityTestTemplate("ST_01", "SQL Injection Test", "HIGH", "APP_A", "UAPP_1");
        t1.setDescription("Testing SQL Injection vulnerabilities in endpoints");
        securityTestTemplateDao.save(t1);

        SecurityTestTemplate t2 = new SecurityTestTemplate("ST_02", "XSS Cross Site Scripting", "MEDIUM", "APP_A", "UAPP_1");
        t2.setDescription("Testing XSS vulnerabilities in form inputs");
        securityTestTemplateDao.save(t2);

        SecurityTestTemplate t3 = new SecurityTestTemplate("ST_03", "CSRF Protection Check", "LOW", "APP_B", "UAPP_2");
        t3.setDescription("Testing CSRF token enforcement");
        securityTestTemplateDao.save(t3);
    }

    @Test
    void testGetSecurityTestList_WithUserAppId() {
        List<SecurityTestTemplate> list = securityTestTemplateDao.getSecurityTestList(
                "SQL", 0, 10, "name", "asc", "APP_A", "UAPP_1"
        );
        assertNotNull(list);
        assertEquals(1, list.size());
        assertEquals("ST_01", list.get(0).getId());
    }

    @Test
    void testGetSecurityTestList_WithAppIdOnly() {
        List<SecurityTestTemplate> list = securityTestTemplateDao.getSecurityTestList(
                null, 0, 10, "createdTime", "desc", "APP_A", null
        );
        assertNotNull(list);
        assertTrue(list.size() >= 2);
    }

    @Test
    void testSearch_PaginationAndSorting() {
        List<SecurityTestTemplate> ascList = securityTestTemplateDao.search(null, 10, 0, "name", "asc");
        assertNotNull(ascList);
        assertTrue(ascList.size() >= 3);

        List<SecurityTestTemplate> descList = securityTestTemplateDao.search(null, 10, 0, "name", "desc");
        assertNotNull(descList);
        assertEquals(ascList.size(), descList.size());

        List<SecurityTestTemplate> paged = securityTestTemplateDao.search(null, 1, 0, null, null);
        assertNotNull(paged);
        assertEquals(1, paged.size());
    }

    @Test
    void testFindByPkAndGettersSetters() {
        SecurityTestTemplate found = securityTestTemplateDao.findByPk("ST_01");
        assertNotNull(found);
        assertEquals("SQL Injection Test", found.getName());
        assertEquals("HIGH", found.getSeverity());
        assertEquals("APP_A", found.getAppId());
        assertEquals("UAPP_1", found.getUserAppId());
        assertFalse(found.getDeleted());
        assertNotNull(found.getCreatedTime());
    }
}
