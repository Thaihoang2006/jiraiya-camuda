package com.example.jiraiya;

import com.example.jiraiya.rest.UserInfoRest;
import com.example.jiraiya.service.UserInfoService;
import com.example.jiraiya.service.impl.UserInfoServiceImpl;
import com.example.jiraiya.wrapper.UserInfoWrapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
public class UserInfoRestTest {

    @Autowired
    private UserInfoRest userInfoRest;

    @Autowired
    private UserInfoService userInfoService;

    @BeforeEach
    void setUp() {
        UserInfoWrapper w = new UserInfoWrapper("REST_U01", "teacher_a", "teachera@vju.edu.vn", "VJU", "PENDING");
        userInfoService.create(w);
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testUpdateRest_Success() {
        UserInfoWrapper updateWrapper = new UserInfoWrapper("REST_U01", UserInfoServiceImpl.REJECTED);
        ResponseEntity<Map<String, String>> response = userInfoRest.update(updateWrapper);

        assertNotNull(response);
        assertEquals(200, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertEquals(UserInfoServiceImpl.SUCCESS, response.getBody().get(UserInfoServiceImpl.STATUS));
    }

    @Test
    void testGetAll_And_GetById_And_Create() {
        // Create new
        UserInfoWrapper newWrapper = new UserInfoWrapper("REST_U02", "student_b", "studentb@vju.edu.vn", "VJU", "PENDING");
        ResponseEntity<com.example.jiraiya.entity.UserInfo> createRes = userInfoRest.create(newWrapper);
        assertNotNull(createRes);
        assertEquals("REST_U02", createRes.getBody().getId());

        // Get by ID
        ResponseEntity<com.example.jiraiya.entity.UserInfo> getRes = userInfoRest.getById("REST_U02");
        assertNotNull(getRes);
        assertEquals(200, getRes.getStatusCode().value());
        assertEquals("student_b", getRes.getBody().getUsername());

        // Get by non-existing ID -> 404
        ResponseEntity<com.example.jiraiya.entity.UserInfo> notFoundRes = userInfoRest.getById("NON_EXISTING");
        assertEquals(404, notFoundRes.getStatusCode().value());

        // Get All
        ResponseEntity<java.util.List<com.example.jiraiya.entity.UserInfo>> allRes = userInfoRest.getAll();
        assertNotNull(allRes);
        assertTrue(allRes.getBody().size() >= 2);
    }
}
