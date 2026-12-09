package com.example.jiraiya.rest;

import com.example.jiraiya.entity.User;
import io.swagger.annotations.Api;
import io.swagger.annotations.SwaggerDefinition;
import io.swagger.annotations.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Api(tags = {"UserRest"})
@SwaggerDefinition(tags = {@Tag(name = "UserRest", description = "REST APIs for User management and Spring Data JPA queries")})
@PreAuthorize("hasRole('ADMIN')")
public interface UserRest {

    @GetMapping("/seed")
    ResponseEntity<Map<String, Object>> seedSampleData();

    @GetMapping
    List<User> getAllUsers();

    @GetMapping("/add")
    ResponseEntity<User> addUserFromBrowser(@RequestParam String name, @RequestParam String email);

    @PostMapping
    ResponseEntity<User> createUser(@RequestBody User user);

    @GetMapping("/{id}")
    ResponseEntity<User> getUserById(@PathVariable Long id);

    @GetMapping("/filter")
    List<User> filterByNameAndEmail(@RequestParam String name, @RequestParam String email);

    @GetMapping("/prefix")
    List<User> getByNamePrefix(@RequestParam String prefix);

    @GetMapping("/latest")
    List<User> getLatestUsers();

    @GetMapping("/search")
    List<User> searchByName(@RequestParam String keyword);

    @GetMapping("/by-email")
    ResponseEntity<User> getUserByEmail(@RequestParam String email);

    @GetMapping("/check-email")
    Map<String, Object> checkEmailExists(@RequestParam String email);

    @GetMapping("/count-domain")
    Map<String, Object> countByDomain(@RequestParam String domain);

    @GetMapping("/search-multi")
    List<User> searchMultiFields(@RequestParam String keyword);

    @GetMapping("/by-domain")
    List<User> getUsersByDomain(@RequestParam String domain);

    @GetMapping("/native")
    List<User> searchByNameNative(@RequestParam String name);

    @GetMapping("/top")
    List<User> getTopNUsers(@RequestParam(defaultValue = "3") int limit);

    @GetMapping("/count")
    Map<String, Object> getTotalUserCount();

    @GetMapping("/update-name")
    ResponseEntity<Map<String, Object>> updateUserName(@RequestParam Long id, @RequestParam String name);

    @DeleteMapping("/{id}")
    ResponseEntity<String> deleteUser(@PathVariable Long id);

    @GetMapping("/sort")
    List<User> getSortedUsers(
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String direction);

    @GetMapping("/sort-multi")
    List<User> getMultiSortedUsers();

    @GetMapping("/page")
    Map<String, Object> getUsersPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "3") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String direction);

    @GetMapping("/search-page")
    Map<String, Object> searchUsersPaged(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "2") int size,
            @RequestParam(defaultValue = "name") String sortBy,
            @RequestParam(defaultValue = "asc") String direction);

    @GetMapping("/slice")
    Map<String, Object> getUsersSlice(
            @RequestParam(defaultValue = "Nguyen Van A") String name,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "2") int size);
}
