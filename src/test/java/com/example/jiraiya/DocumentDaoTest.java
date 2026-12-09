package com.example.jiraiya;

import com.example.jiraiya.dao.IDocumentDao;
import com.example.jiraiya.entity.Document;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
public class DocumentDaoTest {

    @Autowired
    private IDocumentDao documentDao;

    private static final String APP_ID = "APP_DAO_TEST_001";

    @Test
    void testAllDocumentDaoMethods() {
        // 1. Tạo document test
        Document doc1 = new Document();
        doc1.setId(UUID.randomUUID().toString());
        doc1.setName("dao_test_file_v1.pdf");
        doc1.setPath("/tmp/dao_test_file.pdf");
        doc1.setAppId(APP_ID);
        doc1.setVersion(1.0);
        doc1.setActive(true);
        doc1.setDeleted(false);
        doc1.setOwner("dao_user");
        doc1.setCreationTime(new Date());
        Document saved = documentDao.create(doc1);
        assertNotNull(saved.getId());

        // 2. findByPk
        Document byPk = documentDao.findByPk(saved.getId());
        assertNotNull(byPk);
        assertEquals(saved.getId(), byPk.getId());

        // 3. getDocumentName
        Document byName = documentDao.getDocumentName("dao_test_file_v1.pdf", APP_ID);
        assertNotNull(byName);

        // 4. getDocumentByAppId
        List<Document> byApp = documentDao.getDocumentByAppId(APP_ID);
        assertNotNull(byApp);
        assertFalse(byApp.isEmpty());

        // 5. findLatestVersion & findHistoryVersions
        Document latest = documentDao.findLatestVersion("dao_test_file_v1.pdf", APP_ID);
        assertNotNull(latest);

        List<Document> history = documentDao.findHistoryVersions("dao_test_file_v1.pdf", APP_ID);
        assertNotNull(history);
        assertFalse(history.isEmpty());

        // 6. existsByNameAndAppId
        boolean exists = documentDao.existsByNameAndAppId("dao_test_file_v1.pdf", APP_ID);
        assertTrue(exists);

        // 7. countActiveByAppId & findActiveDocuments
        long activeCount = documentDao.countActiveByAppId(APP_ID);
        assertTrue(activeCount >= 1);

        List<Document> activeDocs = documentDao.findActiveDocuments(APP_ID);
        assertNotNull(activeDocs);
        assertFalse(activeDocs.isEmpty());

        // 8. findByOwner
        List<Document> byOwner = documentDao.findByOwner("dao_user");
        assertNotNull(byOwner);
        assertFalse(byOwner.isEmpty());

        // 9. softDelete
        int deletedRows = documentDao.softDelete(saved.getId());
        assertEquals(1, deletedRows);

        // 10. softDeleteByAppId
        int delByApp = documentDao.softDeleteByAppId(APP_ID);
        assertTrue(delByApp >= 0);

        // 11. getDoc and getDocCount with various branches
        List<Document> docs1 = documentDao.getDoc("dao_test", 0, 10, "name", "asc", APP_ID);
        assertNotNull(docs1);

        List<Document> docs2 = documentDao.getDoc(null, null, null, null, null, APP_ID);
        assertNotNull(docs2);

        List<Document> docs3 = documentDao.getDoc("   ", 0, 5, "creationTime", "desc", APP_ID);
        assertNotNull(docs3);

        int count1 = documentDao.getDocCount("dao_test", APP_ID);
        assertTrue(count1 >= 0);

        int count2 = documentDao.getDocCount(null, APP_ID);
        assertTrue(count2 >= 0);

        // 12. getDocumentName not found (tests NoResultException)
        Document notFound = documentDao.getDocumentName("completely_non_existent.pdf", APP_ID);
        assertNull(notFound);
    }
}
