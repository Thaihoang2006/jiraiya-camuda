package com.example.jiraiya;

import com.example.jiraiya.entity.UserInfo;
import com.example.jiraiya.exception.ValidationException;
import com.example.jiraiya.service.UserInfoService;
import com.example.jiraiya.service.impl.UserInfoServiceImpl;
import com.example.jiraiya.wrapper.UserInfoWrapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
public class UserInfoServiceTest {

    @Autowired
    private UserInfoService userInfoService;

    @BeforeEach
    void setUp() {
        UserInfoWrapper w = new UserInfoWrapper("USR_01", "nguyenvana", "vana@vju.edu.vn", "Khoa CNTT", "PENDING");
        w.setRole("ROLE_LECTURER");
        userInfoService.create(w);
    }

    @Test
    void testUpdate_IdFieldCannotBeEmpty() {
        UserInfoWrapper wrapper = new UserInfoWrapper(null, "REJECTED");
        ValidationException ex = assertThrows(ValidationException.class, () -> userInfoService.update(wrapper));
        assertEquals(UserInfoServiceImpl.ID_FIELD_CANNOT_BE_EMPTY, ex.getMessage());
    }

    @Test
    void testUpdate_NoUserWithSuchId() {
        UserInfoWrapper wrapper = new UserInfoWrapper("NON_EXISTING_ID", "REJECTED");
        ValidationException ex = assertThrows(ValidationException.class, () -> userInfoService.update(wrapper));
        assertEquals(UserInfoServiceImpl.NO_USER_WITH_SUCH_ID, ex.getMessage());
    }

    @Test
    void testUpdate_RejectedStatus() {
        UserInfoWrapper wrapper = new UserInfoWrapper("USR_01", UserInfoServiceImpl.REJECTED);
        Map<String, String> result = userInfoService.update(wrapper);

        assertNotNull(result);
        assertEquals(UserInfoServiceImpl.SUCCESS, result.get(UserInfoServiceImpl.STATUS));

        UserInfo updated = userInfoService.getById("USR_01");
        assertNotNull(updated);
        assertEquals(UserInfoServiceImpl.REJECTED, updated.getStatus());
    }

    @Test
    void testUpdate_Approve_CreateOrgAndUserUM() {
        // Lần đầu với tổ chức mới chưa có trong UM
        UserInfoWrapper wrapper = new UserInfoWrapper("USR_01", "nguyenvana", "vana@vju.edu.vn", "Phong Nghien Cuu", "APPROVED");
        Map<String, String> result = userInfoService.update(wrapper);

        assertNotNull(result);
        assertEquals(UserInfoServiceImpl.SUCCESS, result.get(UserInfoServiceImpl.STATUS));

        UserInfo updated = userInfoService.getById("USR_01");
        assertNotNull(updated);
        assertEquals("APPROVED", updated.getStatus());
        assertEquals("Phong Nghien Cuu", updated.getOrganisation());

        // Lần thứ hai với tổ chức đã tồn tại trong UM (kiểm tra nhánh !orgList.contains false)
        UserInfoWrapper wrapper2 = new UserInfoWrapper("USR_01", "nguyenvana", "vana@vju.edu.vn", "Phong Nghien Cuu", "APPROVED");
        Map<String, String> result2 = userInfoService.update(wrapper2);
        assertNotNull(result2);
        assertEquals(UserInfoServiceImpl.SUCCESS, result2.get(UserInfoServiceImpl.STATUS));
    }

    @Test
    void testUserInfoEntityAndWrapperGettersSetters() {
        UserInfo info = new UserInfo();
        info.setId("U_TEST");
        info.setUsername("testuser");
        info.setEmail("test@vju.edu.vn");
        info.setOrganisation("VJU");
        info.setStatus("PENDING");
        info.setRole("ROLE_STUDENT");

        assertEquals("U_TEST", info.getId());
        assertEquals("testuser", info.getUsername());
        assertEquals("test@vju.edu.vn", info.getEmail());
        assertEquals("VJU", info.getOrganisation());
        assertEquals("PENDING", info.getStatus());
        assertEquals("ROLE_STUDENT", info.getRole());
        assertNotNull(info.getCreatedAt());
        assertNotNull(info.getUpdatedAt());

        UserInfoWrapper wrap = new UserInfoWrapper();
        wrap.setId("W_TEST");
        wrap.setUsername("wuser");
        wrap.setEmail("w@vju.edu.vn");
        wrap.setOrganisation("WOrg");
        wrap.setStatus("WStatus");
        wrap.setRole("WRole");

        assertEquals("W_TEST", wrap.getId());
        assertEquals("wuser", wrap.getUsername());
        assertEquals("w@vju.edu.vn", wrap.getEmail());
        assertEquals("WOrg", wrap.getOrganisation());
        assertEquals("WStatus", wrap.getStatus());
        assertEquals("WRole", wrap.getRole());
        assertNotNull(wrap.toString());

        // Branches for getOrganizationList, createOrganizationUM and createUserUM
        assertNotNull(userInfoService.getOrganizationList(null));
        assertNotNull(userInfoService.getOrganizationList(new UserInfoWrapper()));

        userInfoService.createOrganizationUM(null);
        userInfoService.createOrganizationUM(new UserInfoWrapper());
        userInfoService.createOrganizationUM(new UserInfoWrapper("U1", "u", "e", "   ", "s"));
        userInfoService.createOrganizationUM(new UserInfoWrapper("U2", "u", "e", "Khoa CNTT", "s"));

        Map<String, String> nullUserRes = userInfoService.createUserUM(new UserInfoWrapper(), null);
        assertNotNull(nullUserRes);

        UserInfo freshUser = new UserInfo();
        freshUser.setId("FRESH_01");
        freshUser.setUsername("fresh");
        userInfoService.createUserUM(new UserInfoWrapper("FRESH_01", "fresh", "f@vju.edu.vn", null, null), freshUser);

        UserInfo createdPending = userInfoService.create(new UserInfoWrapper("PEND_01", "p", "p@test.com", "org", null));
        assertNotNull(createdPending);
        assertEquals("PENDING", createdPending.getStatus());
    }
}
