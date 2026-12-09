package com.example.jiraiya;

import com.example.jiraiya.common.ApiResponse;
import com.example.jiraiya.entity.Document;
import com.example.jiraiya.rest.DocumentRest;
import com.example.jiraiya.service.MinioStorageService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.when;

@SpringBootTest
@Transactional
public class DocumentControllerTest {

    @Autowired
    private DocumentRest documentController;

    @MockitoBean
    private MinioStorageService minioStorageService;

    private static final String APP_ID = "APP_CTRL_TEST_001";

    @BeforeEach
    void setUp() {
        when(minioStorageService.uploadFile(any(), any(), any(), anyLong())).thenReturn("documents/mock_path.pdf");
        when(minioStorageService.downloadFile(any())).thenReturn("Mock download bytes".getBytes());
    }

    @Test
    void uploadAndGetAllAndSearch_Success() {
        MockMultipartFile file = new MockMultipartFile(
                "files",
                "test_ctrl.pdf",
                "application/pdf",
                "Sample PDF content for controller test".getBytes()
        );

        ApiResponse<List<Document>> uploadRes = documentController.uploadDocuments(Collections.singletonList(file), APP_ID);
        assertNotNull(uploadRes.getData());
        assertFalse(uploadRes.getData().isEmpty());
        String docId = uploadRes.getData().get(0).getId();

        ApiResponse<List<Document>> allDocs = documentController.getAllDocuments();
        assertNotNull(allDocs.getData());

        ApiResponse<List<Document>> byApp = documentController.getDocumentsByAppId(APP_ID);
        assertNotNull(byApp.getData());

        ApiResponse<Map<String, Object>> search = documentController.searchDocuments(APP_ID, "", 0, 10, "creationTime", "desc");
        assertNotNull(search.getData().get("documents"));

        ApiResponse<List<Document>> history = documentController.getHistoryVersions("test_ctrl.pdf", APP_ID);
        assertNotNull(history.getData());

        ApiResponse<Document> latest = documentController.getLatestDocument("test_ctrl.pdf", APP_ID);
        assertNotNull(latest.getData());

        ApiResponse<List<Document>> byOwner = documentController.getDocumentsByOwner("anonymous");
        assertNotNull(byOwner.getData());

        // Download endpoints
        ResponseEntity<byte[]> dl1 = documentController.downloadDocument(null, docId);
        assertNotNull(dl1.getBody());

        ResponseEntity<byte[]> dl2 = documentController.downloadDocument("documents/mock_path.pdf", null);
        assertNotNull(dl2.getBody());

        ResponseEntity<byte[]> dl3 = documentController.downloadDocumentById(docId);
        assertNotNull(dl3.getBody());

        ApiResponse<String> delRes = documentController.deleteDocument(Map.of("id", docId));
        assertEquals(200, delRes.getStatus());

        ApiResponse<String> delAppRes = documentController.deleteDocumentsByAppId(APP_ID);
        assertEquals(200, delAppRes.getStatus());
    }
}
