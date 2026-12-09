package com.example.jiraiya.repository;

import com.example.jiraiya.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.data.domain.Sort;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // =========================================================================
    // 1. TỰ SINH QUERY THEO TÊN METHOD (Derived Query Methods)
    // Spring Data JPA tự động phân tích cú pháp tên hàm để sinh câu lệnh SQL
    // =========================================================================

    // Tương đương: SELECT * FROM users WHERE name = ?
    List<User> findByName(String name);

    // Tương đương: SELECT * FROM users WHERE name LIKE '%keyword%'
    List<User> findByNameContaining(String keyword);

    // Tương đương: SELECT * FROM users WHERE email = ?
    Optional<User> findByEmail(String email);

    // Tương đương: SELECT * FROM users WHERE name = ? AND email = ?
    List<User> findByNameAndEmail(String name, String email);

    // Tương đương: SELECT * FROM users WHERE LOWER(name) LIKE 'prefix%'
    List<User> findByNameStartingWithIgnoreCase(String prefix);

    // Tương đương: SELECT * FROM users ORDER BY id DESC (Lấy danh sách mới nhất)
    List<User> findAllByOrderByIdDesc();

    // Tương đương: SELECT COUNT(*) > 0 FROM users WHERE email = ?
    boolean existsByEmail(String email);

    // Tương đương: SELECT COUNT(*) FROM users WHERE email LIKE '%domain'
    long countByEmailEndingWith(String domain);


    // =========================================================================
    // 2. TỰ VIẾT QUERY BẰNG JPQL (Java Persistence Query Language)
    // Viết truy vấn hướng đối tượng trên Entity class (User) và trường Java (u.name, u.email)
    // =========================================================================

    // Tìm kiếm theo đuôi email
    @Query("SELECT u FROM User u WHERE u.email LIKE %:domain")
    List<User> findByEmailDomain(@Param("domain") String domain);

    // Tìm kiếm thông minh: từ khóa xuất hiện ở Tên HOẶC Email (không phân biệt hoa/thường)
    @Query("SELECT u FROM User u WHERE LOWER(u.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(u.email) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<User> searchByNameOrEmail(@Param("keyword") String keyword);

    // Cập nhật tên user theo ID (@Modifying và @Transactional cho các thao tác UPDATE/DELETE)
    @Modifying
    @Transactional
    @Query("UPDATE User u SET u.name = :name WHERE u.id = :id")
    int updateUserName(@Param("id") Long id, @Param("name") String name);


    // =========================================================================
    // 3. TỰ VIẾT QUERY BẰNG SQL THUẦN (Native SQL Query)
    // Viết trực tiếp câu lệnh SQL của hệ quản trị CSDL (MySQL) với nativeQuery = true
    // =========================================================================

    // Tìm chính xác theo tên bằng SQL thuần
    @Query(value = "SELECT * FROM users WHERE name = :name", nativeQuery = true)
    List<User> findByNameNative(@Param("name") String name);

    // Lấy top N người dùng mới nhất dùng từ khóa LIMIT của MySQL
    @Query(value = "SELECT * FROM users ORDER BY id DESC LIMIT :limit", nativeQuery = true)
    List<User> findTopNUsers(@Param("limit") int limit);

    // Đếm tổng số bản ghi bằng SQL thuần
    @Query(value = "SELECT COUNT(*) FROM users", nativeQuery = true)
    long countTotalUsersNative();

    // =========================================================================
    // 4. PHÂN TRANG (PAGINATION) VÀ SẮP XẾP (SORTING) THEO BAELDUNG
    // =========================================================================

    // 4.1. Phân trang tìm kiếm theo từ khóa trong tên (trả về Page<User> có tổng số trang/phần tử)
    Page<User> findByNameContaining(String keyword, Pageable pageable);

    // 4.2. Sắp xếp động tìm kiếm theo từ khóa trong tên (truyền Sort vào)
    List<User> findByNameContaining(String keyword, Sort sort);

    // 4.3. Phân trang dùng Slice (tối ưu hiệu năng, KHÔNG chạy câu SELECT COUNT(*))
    Slice<User> findByName(String name, Pageable pageable);

    // 4.4. Phân trang kết hợp JPQL Query
    @Query("SELECT u FROM User u WHERE u.email LIKE %:domain")
    Page<User> findByEmailDomainPage(@Param("domain") String domain, Pageable pageable);

    // 4.5. Sắp xếp động kết hợp JPQL Query
    @Query("SELECT u FROM User u WHERE u.email LIKE %:domain")
    List<User> findByEmailDomainSort(@Param("domain") String domain, Sort sort);
}
