package com.example.jiraiya.service.impl;

import com.example.jiraiya.dao.IStudentDao;
import com.example.jiraiya.entity.Student;
import com.example.jiraiya.service.StudentService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class StudentServiceImpl implements StudentService {

    private final IStudentDao studentDao;

    public StudentServiceImpl(IStudentDao studentDao) {
        this.studentDao = studentDao;
    }

    @Override
    public Student save(Student student) {
        return studentDao.save(student);
    }

    @Override
    public Student update(Student student) {
        return studentDao.update(student);
    }

    @Override
    public void delete(Long id) {
        studentDao.delete(id);
    }

    @Override
    public Student getById(Long id) {
        return studentDao.getById(id);
    }

    @Override
    public List<Student> findAll() {
        return studentDao.findAll();
    }

    // ==========================================
    // SẮP XẾP VÀ PHÂN TRANG (Pagination & Sorting)
    // ==========================================

    @Override
    public List<Student> findAll(Sort sort) {
        return studentDao.findAll(sort);
    }

    @Override
    public Page<Student> findAll(Pageable pageable) {
        return studentDao.findAll(pageable);
    }

    @Override
    public Page<Student> searchByKeywordQuery(String keyword, Pageable pageable) {
        return studentDao.searchByKeywordQuery(keyword, pageable);
    }

    @Override
    public Page<Student> findByDepartmentQuery(String department, Pageable pageable) {
        return studentDao.findByDepartmentQuery(department, pageable);
    }

    @Override
    public Page<Student> findAll(com.example.jiraiya.hibernateDao.QueryObject queryObject) {
        return studentDao.findAll(queryObject);
    }

    // ==========================================
    // CÁC HÀM CŨ
    // ==========================================

    @Override
    public List<Student> findAllByOrderByIdAsc() {
        return studentDao.findAllByOrderByIdAsc();
    }

    @Override
    public List<Student> findAllByOrderByIdDesc() {
        return studentDao.findAllByOrderByIdDesc();
    }

    @Override
    public List<Student> findAllByOrderByNameAsc() {
        return studentDao.findAllByOrderByNameAsc();
    }

    @Override
    public List<Student> findByDepartmentQuery(String department) {
        return studentDao.findByDepartmentQuery(department);
    }

    @Override
    public List<Student> searchByKeywordQuery(String keyword) {
        return studentDao.searchByKeywordQuery(keyword);
    }

    @Override
    public boolean existsByEmail(String email) {
        return studentDao.existsByEmail(email);
    }
}