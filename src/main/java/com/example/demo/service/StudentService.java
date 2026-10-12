package com.example.demo.service;

import com.example.demo.entity.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.List;

public interface StudentService {

    Student save(Student student);

    Student update(Student student);

    void delete(Long id);

    Student getById(Long id);

    List<Student> findAll();

    // ==========================================
    // SẮP XẾP VÀ PHÂN TRANG (Pagination & Sorting)
    // ==========================================
    List<Student> findAll(Sort sort);

    Page<Student> findAll(Pageable pageable);

    Page<Student> searchByKeywordQuery(String keyword, Pageable pageable);

    Page<Student> findByDepartmentQuery(String department, Pageable pageable);

    Page<Student> findAll(com.example.demo.hibernateDao.QueryObject queryObject);

    // ==========================================
    // CÁC HÀM CŨ
    // ==========================================
    List<Student> findAllByOrderByIdAsc();

    List<Student> findAllByOrderByIdDesc();

    List<Student> findAllByOrderByNameAsc();

    List<Student> findByDepartmentQuery(String department);

    List<Student> searchByKeywordQuery(String keyword);

    boolean existsByEmail(String email);
}