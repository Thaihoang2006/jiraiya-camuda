package com.example.jiraiya.rest.impl;

import com.example.jiraiya.dao.UserDAO;
import com.example.jiraiya.entity.User;
import com.example.jiraiya.repository.UserRepository;
import com.example.jiraiya.rest.UserRest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Slice;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserRestImpl implements UserRest {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserDAO userDAO;

    // 0. SEED DATA: Náº P NHANH Dá»® LIá»†U MáºªU Äá»‚ TEST
    // GET http://localhost:8081/api/users/seed
    @Override
    @GetMapping("/seed")
    public ResponseEntity<Map<String, Object>> seedSampleData() {
        String[][] sampleUsers = {
            {"Nguyen Van A", "a@gmail.com"},
            {"Tran Thi B", "b@yahoo.com"},
            {"Le Van C", "c@gmail.com"},
            {"Pham Thi D", "d@outlook.com"},
            {"Hoang Van E", "e@gmail.com"}
        };
        for (String[] sample : sampleUsers) {
            if (!userRepository.existsByEmail(sample[1])) {
                userRepository.save(new User(sample[0], sample[1]));
            }
        }
        Map<String, Object> response = new HashMap<>();
        response.put("message", "ÄÃ£ khá»Ÿi táº¡o xong dá»¯ liá»‡u máº«u!");
        response.put("totalUsers", userRepository.count());
        response.put("users", userRepository.findAll());
        return ResponseEntity.ok(response);
    }

    // 1. Láº¤Y TOÃ€N Bá»˜ USERS
    // GET http://localhost:8081/api/users
    @Override
    @GetMapping
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // 2. Táº O USER NHANH Tá»ª URL TRÃŒNH DUYá»†T Báº°NG QUERY PARAM
    // GET http://localhost:8081/api/users/add?name=NguyenVanA&email=a@gmail.com
    @Override
    @GetMapping("/add")
    public ResponseEntity<User> addUserFromBrowser(@RequestParam String name, @RequestParam String email) {
        User user = new User(name, email);
        User savedUser = userRepository.save(user);
        return ResponseEntity.ok(savedUser);
    }

    // 3. Táº O USER CHUáº¨N REST API (POST JSON)
    // POST http://localhost:8081/api/users
    @Override
    @PostMapping
    public ResponseEntity<User> createUser(@RequestBody User user) {
        User savedUser = userRepository.save(user);
        return ResponseEntity.ok(savedUser);
    }

    // 4. Láº¤Y THEO ID
    // GET http://localhost:8081/api/users/1
    @Override
    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        return userRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // 5. QUERY Tá»° SINH: TÃŒM THEO TÃŠN VÃ€ EMAIL (findByNameAndEmail)
    // GET http://localhost:8081/api/users/filter?name=Nguyen Van A&email=a@gmail.com
    @Override
    @GetMapping("/filter")
    public List<User> filterByNameAndEmail(@RequestParam String name, @RequestParam String email) {
        return userRepository.findByNameAndEmail(name, email);
    }

    // 6. QUERY Tá»° SINH: TÃŒM THEO TIá»€N Tá» TÃŠN (findByNameStartingWithIgnoreCase)
    // GET http://localhost:8081/api/users/prefix?prefix=Nguyen
    @Override
    @GetMapping("/prefix")
    public List<User> getByNamePrefix(@RequestParam String prefix) {
        return userRepository.findByNameStartingWithIgnoreCase(prefix);
    }

    // 7. QUERY Tá»° SINH: Sáº®P Xáº¾P ID GIáº¢M Dáº¦N (findAllByOrderByIdDesc)
    // GET http://localhost:8081/api/users/latest
    @Override
    @GetMapping("/latest")
    public List<User> getLatestUsers() {
        return userRepository.findAllByOrderByIdDesc();
    }

    // 8. QUERY Tá»° SINH: TÃŒM THEO TÃŠN CHá»¨A Tá»ª KHÃ“A (findByNameContaining)
    // GET http://localhost:8081/api/users/search?keyword=Nguyen
    @Override
    @GetMapping("/search")
    public List<User> searchByName(@RequestParam String keyword) {
        return userRepository.findByNameContaining(keyword);
    }

    // 9. QUERY Tá»° SINH: TÃŒM CHÃNH XÃC THEO EMAIL (findByEmail)
    // GET http://localhost:8081/api/users/by-email?email=a@gmail.com
    @Override
    @GetMapping("/by-email")
    public ResponseEntity<User> getUserByEmail(@RequestParam String email) {
        return userRepository.findByEmail(email)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // 10. QUERY Tá»° SINH: KIá»‚M TRA EMAIL Tá»’N Táº I (existsByEmail)
    // GET http://localhost:8081/api/users/check-email?email=a@gmail.com
    @Override
    @GetMapping("/check-email")
    public Map<String, Object> checkEmailExists(@RequestParam String email) {
        boolean exists = userRepository.existsByEmail(email);
        Map<String, Object> res = new HashMap<>();
        res.put("email", email);
        res.put("exists", exists);
        return res;
    }

    // 11. QUERY Tá»° SINH: Äáº¾M Sá» USER THEO ÄUÃ”I DOMAIN (countByEmailEndingWith)
    // GET http://localhost:8081/api/users/count-domain?domain=gmail.com
    @Override
    @GetMapping("/count-domain")
    public Map<String, Object> countByDomain(@RequestParam String domain) {
        long count = userRepository.countByEmailEndingWith(domain);
        Map<String, Object> res = new HashMap<>();
        res.put("domain", domain);
        res.put("count", count);
        return res;
    }

    // 12. QUERY JPQL: TÃŒM KIáº¾M ÄA Cá»˜T (TÃŠN HOáº¶C EMAIL)
    // GET http://localhost:8081/api/users/search-multi?keyword=van
    @Override
    @GetMapping("/search-multi")
    public List<User> searchMultiFields(@RequestParam String keyword) {
        return userRepository.searchByNameOrEmail(keyword);
    }

    // 13. QUERY JPQL: TÃŒM THEO ÄUÃ”I EMAIL (@Query JPQL)
    // GET http://localhost:8081/api/users/by-domain?domain=gmail.com
    @Override
    @GetMapping("/by-domain")
    public List<User> getUsersByDomain(@RequestParam String domain) {
        return userRepository.findByEmailDomain(domain);
    }

    // 14. QUERY NATIVE SQL: TÃŒM THEO TÃŠN (@Query nativeQuery=true)
    // GET http://localhost:8081/api/users/native?name=Nguyen Van A
    @Override
    @GetMapping("/native")
    public List<User> searchByNameNative(@RequestParam String name) {
        return userRepository.findByNameNative(name);
    }

    // 15. QUERY NATIVE SQL: Láº¤Y TOP N USER Má»šI NHáº¤T DÃ™NG LIMIT
    // GET http://localhost:8081/api/users/top?limit=3
    @Override
    @GetMapping("/top")
    public List<User> getTopNUsers(@RequestParam(defaultValue = "3") int limit) {
        return userRepository.findTopNUsers(limit);
    }

    // 16. QUERY NATIVE SQL: Äáº¾M Tá»”NG Sá» LÆ¯á»¢NG USER
    // GET http://localhost:8081/api/users/count
    @Override
    @GetMapping("/count")
    public Map<String, Object> getTotalUserCount() {
        long count = userRepository.countTotalUsersNative();
        Map<String, Object> res = new HashMap<>();
        res.put("totalUsers", count);
        return res;
    }

    // 17. QUERY Cáº¬P NHáº¬T: UPDATE TÃŠN USER DÃ™NG @Modifying @Query
    // GET http://localhost:8081/api/users/update-name?id=1&name=Nguyen Van A (VIP)
    @Override
    @GetMapping("/update-name")
    public ResponseEntity<Map<String, Object>> updateUserName(@RequestParam Long id, @RequestParam String name) {
        int updatedRows = userRepository.updateUserName(id, name);
        Map<String, Object> res = new HashMap<>();
        res.put("id", id);
        res.put("newName", name);
        res.put("updatedRows", updatedRows);
        res.put("message", updatedRows > 0 ? "Cáº­p nháº­t thÃ nh cÃ´ng!" : "KhÃ´ng tÃ¬m tháº¥y User vá»›i ID: " + id);
        return ResponseEntity.ok(res);
    }

    // 18. XÃ“A USER THEO ID
    // DELETE http://localhost:8081/api/users/1
    @Override
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteUser(@PathVariable Long id) {
        if (userRepository.existsById(id)) {
            userRepository.deleteById(id);
            return ResponseEntity.ok("ÄÃ£ xÃ³a user cÃ³ ID: " + id);
        }
        return ResponseEntity.notFound().build();
    }

    // =========================================================================
    // CÃC ENDPOINT CHO PHÃ‚N TRANG (PAGINATION) VÃ€ Sáº®P Xáº¾P (SORTING) QUA DAO
    // =========================================================================

    // 19. Sáº®P Xáº¾P Äá»˜NG (DÃ¹ng DAO -> Sort.by)
    // VÃ­ dá»¥: GET http://localhost:8081/api/users/sort?sortBy=name&direction=asc
    //        GET http://localhost:8081/api/users/sort?sortBy=id&direction=desc
    @Override
    @GetMapping("/sort")
    public List<User> getSortedUsers(
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {
        return userDAO.findAllUsersSorted(sortBy, direction);
    }

    // 20. Sáº®P Xáº¾P NHIá»€U Cá»˜T (Multi-column sorting: name ASC, id DESC)
    // GET http://localhost:8081/api/users/sort-multi
    @Override
    @GetMapping("/sort-multi")
    public List<User> getMultiSortedUsers() {
        return userDAO.findAllUsersMultiSorted();
    }

    // 21. PHÃ‚N TRANG Káº¾T Há»¢P Sáº®P Xáº¾P (DÃ¹ng DAO -> Page<User>)
    // VÃ­ dá»¥: GET http://localhost:8081/api/users/page?page=0&size=3&sortBy=id&direction=asc
    @Override
    @GetMapping("/page")
    public Map<String, Object> getUsersPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "3") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        Page<User> userPage = userDAO.getUsersWithPagination(page, size, sortBy, direction);

        Map<String, Object> response = new HashMap<>();
        response.put("content", userPage.getContent());              // Dá»¯ liá»‡u cá»§a trang hiá»‡n táº¡i
        response.put("currentPage", userPage.getNumber());           // Trang hiá»‡n táº¡i (0-indexed)
        response.put("pageSize", userPage.getSize());                // Sá»‘ pháº§n tá»­ má»—i trang
        response.put("totalElements", userPage.getTotalElements());  // Tá»•ng sá»‘ báº£n ghi (tá»« SELECT COUNT(*))
        response.put("totalPages", userPage.getTotalPages());        // Tá»•ng sá»‘ trang
        response.put("isFirst", userPage.isFirst());                 // CÃ³ pháº£i trang Ä‘áº§u khÃ´ng
        response.put("isLast", userPage.isLast());                   // CÃ³ pháº£i trang cuá»‘i khÃ´ng
        response.put("hasNext", userPage.hasNext());                 // CÃ³ trang sau khÃ´ng
        return response;
    }

    // 22. PHÃ‚N TRANG TÃŒM KIáº¾M THEO Tá»ª KHÃ“A (Page<User>)
    // VÃ­ dá»¥: GET http://localhost:8081/api/users/search-page?keyword=Nguyen&page=0&size=2
    @Override
    @GetMapping("/search-page")
    public Map<String, Object> searchUsersPaged(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "2") int size,
            @RequestParam(defaultValue = "name") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        Page<User> userPage = userDAO.searchUsersPaged(keyword, page, size, sortBy, direction);

        Map<String, Object> response = new HashMap<>();
        response.put("keyword", keyword);
        response.put("content", userPage.getContent());
        response.put("currentPage", userPage.getNumber());
        response.put("totalPages", userPage.getTotalPages());
        response.put("totalElements", userPage.getTotalElements());
        return response;
    }

    // 23. PHÃ‚N TRANG HIá»†U NÄ‚NG CAO Báº°NG SLICE (Slice<User> - KhÃ´ng tá»‘n cÃ¢u lá»‡nh COUNT)
    // VÃ­ dá»¥: GET http://localhost:8081/api/users/slice?name=Nguyen Van A&page=0&size=2
    @Override
    @GetMapping("/slice")
    public Map<String, Object> getUsersSlice(
            @RequestParam(defaultValue = "Nguyen Van A") String name,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "2") int size) {

        Slice<User> userSlice = userDAO.getUsersSliced(name, page, size);

        Map<String, Object> response = new HashMap<>();
        response.put("content", userSlice.getContent());
        response.put("currentPage", userSlice.getNumber());
        response.put("hasNext", userSlice.hasNext());                // CÃ³ trang sau khÃ´ng (dÃ nh cho xem tiáº¿p / cuá»™n vÃ´ táº­n)
        response.put("numberOfElements", userSlice.getNumberOfElements());
        return response;
    }
}
