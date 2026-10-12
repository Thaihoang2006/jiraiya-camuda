package com.example.demo.controller;

import com.example.demo.entity.User;
import com.example.demo.repository.UserRepository;
import com.example.demo.dao.UserDAO;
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
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserDAO userDAO;

    // 0. SEED DATA: NẠP NHANH DỮ LIỆU MẪU ĐỂ TEST
    // GET http://localhost:8080/api/users/seed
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
        response.put("message", "Đã khởi tạo xong dữ liệu mẫu!");
        response.put("totalUsers", userRepository.count());
        response.put("users", userRepository.findAll());
        return ResponseEntity.ok(response);
    }

    // 1. LẤY TOÀN BỘ USERS
    // GET http://localhost:8080/api/users
    @GetMapping
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // 2. TẠO USER NHANH TỪ URL TRÌNH DUYỆT BẰNG QUERY PARAM
    // GET http://localhost:8080/api/users/add?name=NguyenVanA&email=a@gmail.com
    @GetMapping("/add")
    public ResponseEntity<User> addUserFromBrowser(@RequestParam String name, @RequestParam String email) {
        User user = new User(name, email);
        User savedUser = userRepository.save(user);
        return ResponseEntity.ok(savedUser);
    }

    // 3. TẠO USER CHUẨN REST API (POST JSON)
    // POST http://localhost:8080/api/users
    @PostMapping
    public ResponseEntity<User> createUser(@RequestBody User user) {
        User savedUser = userRepository.save(user);
        return ResponseEntity.ok(savedUser);
    }

    // 4. LẤY THEO ID
    // GET http://localhost:8080/api/users/1
    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        return userRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // 5. QUERY TỰ SINH: TÌM THEO TÊN VÀ EMAIL (findByNameAndEmail)
    // GET http://localhost:8080/api/users/filter?name=Nguyen Van A&email=a@gmail.com
    @GetMapping("/filter")
    public List<User> filterByNameAndEmail(@RequestParam String name, @RequestParam String email) {
        return userRepository.findByNameAndEmail(name, email);
    }

    // 6. QUERY TỰ SINH: TÌM THEO TIỀN TỐ TÊN (findByNameStartingWithIgnoreCase)
    // GET http://localhost:8080/api/users/prefix?prefix=Nguyen
    @GetMapping("/prefix")
    public List<User> getByNamePrefix(@RequestParam String prefix) {
        return userRepository.findByNameStartingWithIgnoreCase(prefix);
    }

    // 7. QUERY TỰ SINH: SẮP XẾP ID GIẢM DẦN (findAllByOrderByIdDesc)
    // GET http://localhost:8080/api/users/latest
    @GetMapping("/latest")
    public List<User> getLatestUsers() {
        return userRepository.findAllByOrderByIdDesc();
    }

    // 8. QUERY TỰ SINH: TÌM THEO TÊN CHỨA TỪ KHÓA (findByNameContaining)
    // GET http://localhost:8080/api/users/search?keyword=Nguyen
    @GetMapping("/search")
    public List<User> searchByName(@RequestParam String keyword) {
        return userRepository.findByNameContaining(keyword);
    }

    // 9. QUERY TỰ SINH: TÌM CHÍNH XÁC THEO EMAIL (findByEmail)
    // GET http://localhost:8080/api/users/by-email?email=a@gmail.com
    @GetMapping("/by-email")
    public ResponseEntity<User> getUserByEmail(@RequestParam String email) {
        return userRepository.findByEmail(email)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // 10. QUERY TỰ SINH: KIỂM TRA EMAIL TỒN TẠI (existsByEmail)
    // GET http://localhost:8080/api/users/check-email?email=a@gmail.com
    @GetMapping("/check-email")
    public Map<String, Object> checkEmailExists(@RequestParam String email) {
        boolean exists = userRepository.existsByEmail(email);
        Map<String, Object> res = new HashMap<>();
        res.put("email", email);
        res.put("exists", exists);
        return res;
    }

    // 11. QUERY TỰ SINH: ĐẾM SỐ USER THEO ĐUÔI DOMAIN (countByEmailEndingWith)
    // GET http://localhost:8080/api/users/count-domain?domain=gmail.com
    @GetMapping("/count-domain")
    public Map<String, Object> countByDomain(@RequestParam String domain) {
        long count = userRepository.countByEmailEndingWith(domain);
        Map<String, Object> res = new HashMap<>();
        res.put("domain", domain);
        res.put("count", count);
        return res;
    }

    // 12. QUERY JPQL: TÌM KIẾM ĐA CỘT (TÊN HOẶC EMAIL)
    // GET http://localhost:8080/api/users/search-multi?keyword=van
    @GetMapping("/search-multi")
    public List<User> searchMultiFields(@RequestParam String keyword) {
        return userRepository.searchByNameOrEmail(keyword);
    }

    // 13. QUERY JPQL: TÌM THEO ĐUÔI EMAIL (@Query JPQL)
    // GET http://localhost:8080/api/users/by-domain?domain=gmail.com
    @GetMapping("/by-domain")
    public List<User> getUsersByDomain(@RequestParam String domain) {
        return userRepository.findByEmailDomain(domain);
    }

    // 14. QUERY NATIVE SQL: TÌM THEO TÊN (@Query nativeQuery=true)
    // GET http://localhost:8080/api/users/native?name=Nguyen Van A
    @GetMapping("/native")
    public List<User> searchByNameNative(@RequestParam String name) {
        return userRepository.findByNameNative(name);
    }

    // 15. QUERY NATIVE SQL: LẤY TOP N USER MỚI NHẤT DÙNG LIMIT
    // GET http://localhost:8080/api/users/top?limit=3
    @GetMapping("/top")
    public List<User> getTopNUsers(@RequestParam(defaultValue = "3") int limit) {
        return userRepository.findTopNUsers(limit);
    }

    // 16. QUERY NATIVE SQL: ĐẾM TỔNG SỐ LƯỢNG USER
    // GET http://localhost:8080/api/users/count
    @GetMapping("/count")
    public Map<String, Object> getTotalUserCount() {
        long count = userRepository.countTotalUsersNative();
        Map<String, Object> res = new HashMap<>();
        res.put("totalUsers", count);
        return res;
    }

    // 17. QUERY CẬP NHẬT: UPDATE TÊN USER DÙNG @Modifying @Query
    // GET http://localhost:8080/api/users/update-name?id=1&name=Nguyen Van A (VIP)
    @GetMapping("/update-name")
    public ResponseEntity<Map<String, Object>> updateUserName(@RequestParam Long id, @RequestParam String name) {
        int updatedRows = userRepository.updateUserName(id, name);
        Map<String, Object> res = new HashMap<>();
        res.put("id", id);
        res.put("newName", name);
        res.put("updatedRows", updatedRows);
        res.put("message", updatedRows > 0 ? "Cập nhật thành công!" : "Không tìm thấy User với ID: " + id);
        return ResponseEntity.ok(res);
    }

    // 18. XÓA USER THEO ID
    // DELETE http://localhost:8080/api/users/1
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteUser(@PathVariable Long id) {
        if (userRepository.existsById(id)) {
            userRepository.deleteById(id);
            return ResponseEntity.ok("Đã xóa user có ID: " + id);
        }
        return ResponseEntity.notFound().build();
    }

    // =========================================================================
    // CÁC ENDPOINT CHO PHÂN TRANG (PAGINATION) VÀ SẮP XẾP (SORTING) QUA DAO
    // =========================================================================

    // 19. SẮP XẾP ĐỘNG (Dùng DAO -> Sort.by)
    // Ví dụ: GET http://localhost:8080/api/users/sort?sortBy=name&direction=asc
    //        GET http://localhost:8080/api/users/sort?sortBy=id&direction=desc
    @GetMapping("/sort")
    public List<User> getSortedUsers(
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {
        return userDAO.findAllUsersSorted(sortBy, direction);
    }

    // 20. SẮP XẾP NHIỀU CỘT (Multi-column sorting: name ASC, id DESC)
    // GET http://localhost:8080/api/users/sort-multi
    @GetMapping("/sort-multi")
    public List<User> getMultiSortedUsers() {
        return userDAO.findAllUsersMultiSorted();
    }

    // 21. PHÂN TRANG KẾT HỢP SẮP XẾP (Dùng DAO -> Page<User>)
    // Ví dụ: GET http://localhost:8080/api/users/page?page=0&size=3&sortBy=id&direction=asc
    @GetMapping("/page")
    public Map<String, Object> getUsersPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "3") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        Page<User> userPage = userDAO.getUsersWithPagination(page, size, sortBy, direction);

        Map<String, Object> response = new HashMap<>();
        response.put("content", userPage.getContent());              // Dữ liệu của trang hiện tại
        response.put("currentPage", userPage.getNumber());           // Trang hiện tại (0-indexed)
        response.put("pageSize", userPage.getSize());                // Số phần tử mỗi trang
        response.put("totalElements", userPage.getTotalElements());  // Tổng số bản ghi (từ SELECT COUNT(*))
        response.put("totalPages", userPage.getTotalPages());        // Tổng số trang
        response.put("isFirst", userPage.isFirst());                 // Có phải trang đầu không
        response.put("isLast", userPage.isLast());                   // Có phải trang cuối không
        response.put("hasNext", userPage.hasNext());                 // Có trang sau không
        return response;
    }

    // 22. PHÂN TRANG TÌM KIẾM THEO TỪ KHÓA (Page<User>)
    // Ví dụ: GET http://localhost:8080/api/users/search-page?keyword=Nguyen&page=0&size=2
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

    // 23. PHÂN TRANG HIỆU NĂNG CAO BẰNG SLICE (Slice<User> - Không tốn câu lệnh COUNT)
    // Ví dụ: GET http://localhost:8080/api/users/slice?name=Nguyen Van A&page=0&size=2
    @GetMapping("/slice")
    public Map<String, Object> getUsersSlice(
            @RequestParam(defaultValue = "Nguyen Van A") String name,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "2") int size) {

        Slice<User> userSlice = userDAO.getUsersSliced(name, page, size);

        Map<String, Object> response = new HashMap<>();
        response.put("content", userSlice.getContent());
        response.put("currentPage", userSlice.getNumber());
        response.put("hasNext", userSlice.hasNext());                // Có trang sau không (dành cho xem tiếp / cuộn vô tận)
        response.put("numberOfElements", userSlice.getNumberOfElements());
        return response;
    }
}
