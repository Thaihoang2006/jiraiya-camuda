package com.example.jiraiya.dao;

import com.example.jiraiya.entity.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.List;

public interface IStudentDao {

    Student save(Student student);

    Student update(Student student);

    void delete(Long id);

    Student getById(Long id);

    List<Student> findAll();

    // ========================================================
    // SẮP XẾP VÀ PHÂN TRANG (Pagination & Sorting theo Baeldung)
    // ========================================================

    // 1. Sắp xếp động bằng đối tượng Sort (thay vì viết từng hàm riêng)
    List<Student> findAll(Sort sort);

    // 2. Phân trang kết hợp sắp xếp bằng Pageable, trả về Page<Student>
    Page<Student> findAll(Pageable pageable);

    // 3. Phân trang tìm kiếm theo từ khóa
    Page<Student> searchByKeywordQuery(String keyword, Pageable pageable);

    // 4. Phân trang theo khoa
    Page<Student> findByDepartmentQuery(String department, Pageable pageable);

    // 5. Phân trang và sắp xếp qua QueryObject (chuẩn kiến trúc của thầy)
    Page<Student> findAll(com.example.jiraiya.hibernateDao.QueryObject queryObject);


    // ========================================================
    // CÁC HÀM CŨ (Giữ lại để tương thích ngược 100%)
    // ========================================================
    List<Student> findAllByOrderByIdAsc();

    List<Student> findAllByOrderByIdDesc();

    List<Student> findAllByOrderByNameAsc();

    List<Student> findByDepartmentQuery(String department);

    List<Student> searchByKeywordQuery(String keyword);

    boolean existsByEmail(String email);
}