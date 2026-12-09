package com.example.jiraiya;

import com.example.jiraiya.entity.Document;
import com.example.jiraiya.exception.BusinessException;
import com.example.jiraiya.exception.ValidationException;
import com.example.jiraiya.service.DocumentService;
import com.example.jiraiya.service.MinioStorageService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;

@SpringBootTest
@Transactional
public class DocumentServiceImplTest {

    private static final Logger logger = LoggerFactory.getLogger(DocumentServiceImplTest.class);

    @Autowired
    private DocumentService documentService;

    @MockitoBean
    private MinioStorageService minioStorageService;

    private static final String APP_ID = "APP_DETAIL_TEST_001";

    @BeforeEach
    void setUp() {
        when(minioStorageService.uploadFile(any(), anyString(), any(), anyLong()))
                .thenReturn("minio/documents/mock_uploaded_path.pdf");
    }

    @Test
    void create_SingleFile_Success() {
        String fileName = "bao_cao_" + UUID.randomUUID().toString().substring(0, 8) + ".pdf";
        MockMultipartFile file = new MockMultipartFile(
                "files",
                fileName,
                "application/pdf",
                "Noi dung bao cao mon hoc test".getBytes()
        );

        List<Document> created = documentService.create(Collections.singletonList(file), APP_ID);
        assertNotNull(created);
        assertFalse(created.isEmpty());

        Document doc = created.get(0);
        logger.info("Created Document: id={}, name={}, version={}, active={}",
                doc.getId(), doc.getName(), doc.getVersion(), doc.getActive());

        assertEquals(fileName, doc.getName());
        assertEquals(1.0, doc.getVersion());
        assertTrue(doc.getActive());
        assertFalse(doc.getDeleted());
    }

    @Test
    void create_DuplicateName_IncrementsVersion() {
        String fileName = "tai_lieu_" + UUID.randomUUID().toString().substring(0, 8) + ".docx";
        MockMultipartFile fileV1 = new MockMultipartFile(
                "files",
                fileName,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                "Ban thao lan 1".getBytes()
        );

        List<Document> resV1 = documentService.create(Collections.singletonList(fileV1), APP_ID);
        assertNotNull(resV1);
        Document docV1 = resV1.get(0);
        assertEquals(1.0, docV1.getVersion());

        // Upload tiếp file cùng tên vào cùng appId
        MockMultipartFile fileV2 = new MockMultipartFile(
                "files",
                fileName,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                "Ban thao lan 2 sua doi".getBytes()
        );

        List<Document> resV2 = documentService.create(Collections.singletonList(fileV2), APP_ID);
        assertNotNull(resV2);
        Document docV2 = resV2.get(0);

        logger.info("Version 2 Document: id={}, version={}", docV2.getId(), docV2.getVersion());
        assertEquals(2.0, docV2.getVersion());
        assertTrue(docV2.getActive());
    }

    @Test
    void create_SpecialCharactersInFilename_ThrowsValidationException() {
        MockMultipartFile file = new MockMultipartFile(
                "files",
                "file#$*@bad.pdf",
                "application/pdf",
                "dummy content".getBytes()
        );

        assertThrows(ValidationException.class, () -> {
            documentService.create(Collections.singletonList(file), APP_ID);
        });
    }

    @Test
    void create_FileNameTooLong_ThrowsValidationException() {
        String longName = "a".repeat(55) + ".pdf";
        MockMultipartFile file = new MockMultipartFile(
                "files",
                longName,
                "application/pdf",
                "dummy content".getBytes()
        );

        assertThrows(ValidationException.class, () -> {
            documentService.create(Collections.singletonList(file), APP_ID);
        });
    }

    @Test
    void getDoc_Pagination_Success() {
        List<Document> docs = documentService.getDoc("", 0, 10, "creationTime", "desc", APP_ID);
        assertNotNull(docs);
        logger.info("Found {} documents for appId: {}", docs.size(), APP_ID);
    }

    @Test
    void delete_SoftDelete_Success() {
        String fileName = "file_del_" + UUID.randomUUID().toString().substring(0, 8) + ".pdf";
        MockMultipartFile file = new MockMultipartFile(
                "files",
                fileName,
                "application/pdf",
                "Test soft delete".getBytes()
        );

        List<Document> created = documentService.create(Collections.singletonList(file), APP_ID);
        Document doc = created.get(0);

        String result = documentService.delete(Map.of("id", doc.getId()));
        assertNotNull(result);

        // Sau khi xóa mềm, tìm lại qua fetchAndValidateDocumentById sẽ ném ValidationException
        assertThrows(ValidationException.class, () -> {
            documentService.fetchAndValidateDocumentById(Map.of("id", doc.getId()));
        });
    }

    @Test
    void testDocumentService_EdgeCasesAndValidations() {
        // Validation: appId is blank
        assertThrows(ValidationException.class, () ->
                documentService.create(Collections.emptyList(), ""));

        // Validation: files list is empty
        assertThrows(ValidationException.class, () ->
                documentService.create(Collections.emptyList(), APP_ID));

        // Validation: file is null
        List<MultipartFile> nullList = new ArrayList<>();
        nullList.add(null);
        assertThrows(BusinessException.class, () ->
                documentService.create(nullList, APP_ID));

        // getDocCount
        Integer count = documentService.getDocCount("", APP_ID);
        assertNotNull(count);
        assertTrue(count >= 0);

        // fetchAndValidateDocumentById with invalid map
        assertThrows(ValidationException.class, () ->
                documentService.fetchAndValidateDocumentById(Collections.emptyMap()));
        assertThrows(ValidationException.class, () ->
                documentService.fetchAndValidateDocumentById(Map.of("id", "NON_EXISTENT_ID")));

        // delete with invalid map
        assertThrows(ValidationException.class, () ->
                documentService.delete(Collections.emptyMap()));

        // Additional query methods
        List<Document> allDocs = documentService.getAllDocuments();
        assertNotNull(allDocs);

        List<Document> appDocs = documentService.getDocumentsByAppId(APP_ID);
        assertNotNull(appDocs);

        List<Document> history = documentService.getHistoryVersions("unknown_file.pdf", APP_ID);
        assertNotNull(history);

        assertThrows(ValidationException.class, () ->
                documentService.getLatestDocument("unknown_file.pdf", APP_ID));

        List<Document> ownerDocs = documentService.getDocumentsByOwner("admin");
        assertNotNull(ownerDocs);

        documentService.softDeleteByAppId("dummy_empty_app_id");

        assertThrows(ValidationException.class, () -> documentService.download(null));
        assertThrows(ValidationException.class, () -> documentService.downloadById(null));
    }
}
