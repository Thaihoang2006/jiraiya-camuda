package com.example.jiraiya.dao;

import com.example.jiraiya.entity.User;
import com.example.jiraiya.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * LỚP DAO (Data Access Object) CHUYÊN XỬ LÝ TRUY XUẤT DỮ LIỆU, PHÂN TRANG VÀ SẮP XẾP.
 * Áp dụng theo hướng dẫn từ Baeldung:
 * - https://www.baeldung.com/spring-data-sorting
 * - https://www.baeldung.com/spring-data-jpa-pagination-sorting
 */
@Repository
public class UserDAO {

    @Autowired
    private UserRepository userRepository;

    // =========================================================================
    // 1. SẮP XẾP (SORTING) - Dùng đối tượng org.springframework.data.domain.Sort
    // =========================================================================

    /**
     * Sắp xếp danh sách User theo một thuộc tính (ví dụ "name", "id", "email")
     * và hướng sắp xếp ("asc" hoặc "desc").
     */
    public List<User> findAllUsersSorted(String sortBy, String direction) {
        Sort sort = "desc".equalsIgnoreCase(direction)
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        return userRepository.findAll(sort);
    }

    /**
     * Sắp xếp kết hợp nhiều cột (Multi-column sorting):
     * Ví dụ: sắp xếp theo 'name' tăng dần, nếu trùng name thì sắp xếp theo 'id' giảm dần.
     */
    public List<User> findAllUsersMultiSorted() {
        Sort multiSort = Sort.by(Sort.Order.asc("name"), Sort.Order.desc("id"));
        return userRepository.findAll(multiSort);
    }

    // =========================================================================
    // 2. PHÂN TRANG (PAGINATION) - Dùng PageRequest & Page<T>
    // =========================================================================

    /**
     * Phân trang toàn bộ danh sách User kết hợp sắp xếp:
     * - page: số thứ tự trang (bắt đầu từ 0)
     * - size: số phần tử trên mỗi trang
     * - sortBy: cột sắp xếp
     * - direction: "asc" hoặc "desc"
     * 
     * Trả về Page<User>: Chứa danh sách dữ liệu + tổng số trang + tổng số bản ghi
     * (Spring tự động chạy thêm câu lệnh `SELECT COUNT(*)` dưới nền).
     */
    public Page<User> getUsersWithPagination(int page, int size, String sortBy, String direction) {
        Sort sort = "desc".equalsIgnoreCase(direction)
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);
        return userRepository.findAll(pageable);
    }

    /**
     * Phân trang tìm kiếm theo từ khóa trong Tên:
     */
    public Page<User> searchUsersPaged(String keyword, int page, int size, String sortBy, String direction) {
        Sort sort = "desc".equalsIgnoreCase(direction)
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);
        return userRepository.findByNameContaining(keyword, pageable);
    }

    // =========================================================================
    // 3. PHÂN TRANG DÙNG SLICE<T> (Tối ưu hiệu năng cho dữ liệu lớn / Cuộn vô tận)
    // =========================================================================

    /**
     * Khác với Page<T>, Slice<T> KHÔNG chạy câu lệnh COUNT(*) tốn kém,
     * chỉ kiểm tra xem có trang kế tiếp hay không (hasNext()).
     * Thích hợp cho chức năng "Xem thêm" hoặc "Infinite Scroll".
     */
    public Slice<User> getUsersSliced(String name, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return userRepository.findByName(name, pageable);
    }

    // =========================================================================
    // 4. PHÂN TRANG VỚI CÂU LỆNH JPQL QUERY TÙY BIẾN
    // =========================================================================
    public Page<User> getUsersByDomainPaged(String domain, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return userRepository.findByEmailDomainPage(domain, pageable);
    }
}
