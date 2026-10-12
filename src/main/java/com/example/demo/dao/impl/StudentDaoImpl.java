package com.example.demo.dao.impl;

import com.example.demo.dao.IStudentDao;
import com.example.demo.entity.Student;
import com.example.demo.hibernateDao.HibernateGenericDao;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class StudentDaoImpl
        extends HibernateGenericDao<Long, Student>
        implements IStudentDao {

    public StudentDaoImpl(EntityManager entityManager) {
        super(Student.class, entityManager);
    }

    @Override
    public Student save(Student student) {
        return create(student);
    }

    @Override
    public Student update(Student student) {
        return super.update(student);
    }

    @Override
    public void delete(Long id) {
        deleteByPk(id);
    }

    @Override
    public Student getById(Long id) {
        return getEntityManager().find(Student.class, id);
    }

    @Override
    public List<Student> findAll() {
        TypedQuery<Student> query = getEntityManager()
                .createQuery(
                        "SELECT s FROM Student s",
                        Student.class
                );

        return query.getResultList();
    }

    // ========================================================
    // SẮP XẾP VÀ PHÂN TRANG (Pagination & Sorting theo Baeldung)
    // ========================================================

    // 1. Sắp xếp động linh hoạt dùng Sort (tận dụng từ SimpleJpaRepository)
    @Override
    public List<Student> findAll(Sort sort) {
        return super.findAll(sort);
    }

    // 2. Phân trang và sắp xếp dùng Pageable (tận dụng từ SimpleJpaRepository)
    @Override
    public Page<Student> findAll(Pageable pageable) {
        return super.findAll(pageable);
    }

    // 3. Phân trang tìm kiếm theo từ khóa
    @Override
    public Page<Student> searchByKeywordQuery(String keyword, Pageable pageable) {
        String jpql = "SELECT s FROM Student s " +
                "WHERE LOWER(s.studentName) LIKE LOWER(:keyword) " +
                "OR LOWER(s.department.departmentName) LIKE LOWER(:keyword) " +
                "OR LOWER(s.email) LIKE LOWER(:keyword)";

        // Truy vấn lấy dữ liệu với LIMIT và OFFSET thông qua Pageable
        TypedQuery<Student> query = getEntityManager()
                .createQuery(jpql, Student.class)
                .setParameter("keyword", "%" + keyword + "%")
                .setFirstResult((int) pageable.getOffset())
                .setMaxResults(pageable.getPageSize());

        List<Student> students = query.getResultList();

        // Truy vấn đếm tổng số bản ghi (SELECT COUNT)
        String countJpql = "SELECT COUNT(s) FROM Student s " +
                "WHERE LOWER(s.studentName) LIKE LOWER(:keyword) " +
                "OR LOWER(s.department.departmentName) LIKE LOWER(:keyword) " +
                "OR LOWER(s.email) LIKE LOWER(:keyword)";

        Long total = getEntityManager()
                .createQuery(countJpql, Long.class)
                .setParameter("keyword", "%" + keyword + "%")
                .getSingleResult();

        return new PageImpl<>(students, pageable, total);
    }

    // 4. Phân trang theo khoa
    @Override
    public Page<Student> findByDepartmentQuery(String department, Pageable pageable) {
        String jpql = "SELECT s FROM Student s " +
                "WHERE s.department.departmentName = :department";

        TypedQuery<Student> query = getEntityManager()
                .createQuery(jpql, Student.class)
                .setParameter("department", department)
                .setFirstResult((int) pageable.getOffset())
                .setMaxResults(pageable.getPageSize());

        List<Student> students = query.getResultList();

        String countJpql = "SELECT COUNT(s) FROM Student s " +
                "WHERE s.department.departmentName = :department";

        Long total = getEntityManager()
                .createQuery(countJpql, Long.class)
                .setParameter("department", department)
                .getSingleResult();

        return new PageImpl<>(students, pageable, total);
    }

    // ========================================================
    // CÁC HÀM CŨ (Giữ lại để tương thích)
    // ========================================================

    @Override
    public List<Student> findAllByOrderByIdAsc() {
        TypedQuery<Student> query = getEntityManager()
                .createQuery(
                        "SELECT s FROM Student s ORDER BY s.studentId ASC",
                        Student.class
                );

        return query.getResultList();
    }

    @Override
    public List<Student> findAllByOrderByIdDesc() {
        TypedQuery<Student> query = getEntityManager()
                .createQuery(
                        "SELECT s FROM Student s ORDER BY s.studentId DESC",
                        Student.class
                );

        return query.getResultList();
    }

    @Override
    public List<Student> findAllByOrderByNameAsc() {
        TypedQuery<Student> query = getEntityManager()
                .createQuery(
                        "SELECT s FROM Student s ORDER BY s.studentName ASC",
                        Student.class
                );

        return query.getResultList();
    }

    @Override
    public List<Student> findByDepartmentQuery(String department) {
        TypedQuery<Student> query = getEntityManager()
                .createQuery(
                        "SELECT s FROM Student s " +
                                "WHERE s.department.departmentName = :department",
                        Student.class
                )
                .setParameter("department", department);

        return query.getResultList();
    }

    @Override
    public List<Student> searchByKeywordQuery(String keyword) {
        TypedQuery<Student> query = getEntityManager()
                .createQuery(
                        "SELECT s FROM Student s " +
                                "WHERE LOWER(s.studentName) LIKE LOWER(:keyword) " +
                                "OR LOWER(s.department.departmentName) LIKE LOWER(:keyword) " +
                                "OR LOWER(s.email) LIKE LOWER(:keyword)",
                        Student.class
                )
                .setParameter("keyword", "%" + keyword + "%");

        return query.getResultList();
    }

    @Override
    public boolean existsByEmail(String email) {
        Long count = getEntityManager()
                .createQuery(
                        "SELECT COUNT(s) FROM Student s WHERE s.email = :email",
                        Long.class
                )
                .setParameter("email", email)
                .getSingleResult();

        return count > 0;
    }
}