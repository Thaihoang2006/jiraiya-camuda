package com.example.jiraiya;

import com.example.jiraiya.rest.UserRest;
import com.example.jiraiya.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
public class UserControllerTest {

    @Autowired
    private UserRest userController;

    @Autowired
    private com.example.jiraiya.dao.UserDAO userDAO;

    @BeforeEach
    void setUp() {
        userController.seedSampleData();
    }

    @Test
    void getAllUsers_Success() {
        List<User> users = userController.getAllUsers();
        assertNotNull(users);
        assertFalse(users.isEmpty());
    }

    @Test
    void addUser_AndGetById_Success() {
        String email = "test_add_" + System.nanoTime() + "@gmail.com";
        ResponseEntity<User> res = userController.addUserFromBrowser("Test User", email);
        assertNotNull(res.getBody());
        Long id = res.getBody().getId();

        ResponseEntity<User> found = userController.getUserById(id);
        assertNotNull(found.getBody());
        assertEquals("Test User", found.getBody().getName());
    }

    @Test
    void createUser_PostJson_Success() {
        String email = "post_json_" + System.nanoTime() + "@gmail.com";
        User u = new User("Post User", email);
        ResponseEntity<User> created = userController.createUser(u);
        assertNotNull(created.getBody());
        assertEquals("Post User", created.getBody().getName());
    }

    @Test
    void filterAndPrefixAndLatest_Success() {
        String email = "nvt_" + System.nanoTime() + "@gmail.com";
        userController.addUserFromBrowser("Nguyen Van Test", email);
        List<User> filtered = userController.filterByNameAndEmail("Nguyen Van Test", email);
        assertNotNull(filtered);

        List<User> prefix = userController.getByNamePrefix("Nguyen");
        assertNotNull(prefix);

        List<User> latest = userController.getLatestUsers();
        assertNotNull(latest);

        List<User> search = userController.searchByName("Van");
        assertNotNull(search);
    }

    @Test
    void emailQueries_Success() {
        ResponseEntity<User> res = userController.getUserByEmail("a@gmail.com");
        assertNotNull(res);

        Map<String, Object> exists = userController.checkEmailExists("a@gmail.com");
        assertEquals(true, exists.get("exists"));

        Map<String, Object> countDom = userController.countByDomain("gmail.com");
        assertTrue((Long) countDom.get("count") >= 1);

        List<User> multi = userController.searchMultiFields("gmail");
        assertNotNull(multi);

        List<User> byDom = userController.getUsersByDomain("gmail.com");
        assertNotNull(byDom);
    }

    @Test
    void nativeQueries_AndTop_Success() {
        List<User> nativeList = userController.searchByNameNative("Nguyen Van A");
        assertNotNull(nativeList);

        List<User> topUsers = userController.getTopNUsers(2);
        assertNotNull(topUsers);

        Map<String, Object> count = userController.getTotalUserCount();
        assertTrue((Long) count.get("totalUsers") >= 1);
    }

    @Test
    void updateAndDelete_Success() {
        String email = "todelete_" + System.nanoTime() + "@gmail.com";
        ResponseEntity<User> created = userController.addUserFromBrowser("To Delete", email);
        Long id = created.getBody().getId();

        ResponseEntity<Map<String, Object>> updated = userController.updateUserName(id, "Updated Name");
        assertEquals(200, updated.getStatusCode().value());

        ResponseEntity<String> del = userController.deleteUser(id);
        assertEquals(200, del.getStatusCode().value());

        ResponseEntity<User> notFound = userController.getUserById(id);
        assertEquals(404, notFound.getStatusCode().value());
    }

    @Test
    void sortingAndPagination_UserDAO_Success() {
        List<User> sortedAsc = userController.getSortedUsers("name", "asc");
        assertNotNull(sortedAsc);

        List<User> sortedDesc = userController.getSortedUsers("name", "desc");
        assertNotNull(sortedDesc);

        List<User> multi = userController.getMultiSortedUsers();
        assertNotNull(multi);

        Map<String, Object> paged = userController.getUsersPaged(0, 2, "id", "asc");
        assertNotNull(paged.get("content"));

        Map<String, Object> searchPaged = userController.searchUsersPaged("Nguyen", 0, 2, "name", "asc");
        assertNotNull(searchPaged.get("content"));

        Map<String, Object> slice = userController.getUsersSlice("Nguyen Van A", 0, 2);
        assertNotNull(slice.get("content"));

        org.springframework.data.domain.Page<User> domainPaged = userDAO.getUsersByDomainPaged("gmail.com", 0, 2);
        assertNotNull(domainPaged);
    }
}
