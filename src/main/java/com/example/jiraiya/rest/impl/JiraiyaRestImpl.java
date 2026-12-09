package com.example.jiraiya.rest.impl;

import com.example.jiraiya.entity.Department;
import com.example.jiraiya.entity.Student;
import com.example.jiraiya.rest.JiraiyaRest;
import com.example.jiraiya.service.StudentService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping({"/api/jiraiya", "/api/students"})
@CrossOrigin
public class JiraiyaRestImpl implements JiraiyaRest {

    private final StudentService studentService;
    private final EntityManager entityManager;

    public JiraiyaRestImpl(
            StudentService studentService,
            EntityManager entityManager) {

        this.studentService = studentService;
        this.entityManager = entityManager;
    }

    // ========================================================
    // LẤY TẤT CẢ DANH SÁCH (HỖ TRỢ SẮP XẾP ĐỘNG THEO BAELDUNG)
    // ========================================================

    @Override
    @GetMapping
    public ResponseEntity<List<Student>> getAllStudents(
            @RequestParam(required = false) String sort,
            @RequestParam(required = false, defaultValue = "studentId") String sortBy,
            @RequestParam(required = false, defaultValue = "asc") String direction) {

        if (sort != null && !sort.isBlank()) {
            switch (sort.trim().toLowerCase()) {
                case "id_desc":
                    return ResponseEntity.ok(studentService.findAll(Sort.by("studentId").descending()));
                case "id_asc":
                    return ResponseEntity.ok(studentService.findAll(Sort.by("studentId").ascending()));
                case "name_asc":
                    return ResponseEntity.ok(studentService.findAll(Sort.by("studentName").ascending()));
                case "name_desc":
                    return ResponseEntity.ok(studentService.findAll(Sort.by("studentName").descending()));
                default:
                    break;
            }
        }

        Sort dynamicSort = "desc".equalsIgnoreCase(direction)
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        return ResponseEntity.ok(studentService.findAll(dynamicSort));
    }

    // =========================
    // LẤY THEO ID
    // =========================

    @Override
    @GetMapping("/{id}")
    public ResponseEntity<Student> getStudentById(
            @PathVariable Long id) {

        Student student = studentService.getById(id);

        if (student == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(student);
    }

    // =========================
    // THÊM MỚI
    // =========================

    @Override
    @PostMapping
    public ResponseEntity<?> createStudent(
            @RequestBody Student student) {

        try {
            resolveDepartment(student);
            Student savedStudent = studentService.save(student);
            return ResponseEntity.ok(savedStudent);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Không thể thêm: " + e.getMessage());
        }
    }

    // =========================
    // SỬA CẬP NHẬT
    // =========================

    @Override
    @PutMapping("/{id}")
    public ResponseEntity<?> updateStudent(
            @PathVariable Long id,
            @RequestBody Student student) {

        try {
            Student existingStudent = studentService.getById(id);
            if (existingStudent == null) {
                return ResponseEntity.notFound().build();
            }

            student.setStudentId(id);
            resolveDepartment(student);
            Student updatedStudent = studentService.update(student);
            return ResponseEntity.ok(updatedStudent);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Không thể cập nhật: " + e.getMessage());
        }
    }

    // =========================
    // XÓA
    // =========================

    @Override
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteStudent(
            @PathVariable Long id) {

        Student existingStudent = studentService.getById(id);
        if (existingStudent == null) {
            return ResponseEntity.notFound().build();
        }

        studentService.delete(id);
        return ResponseEntity.ok("Xóa thành công!");
    }

    // ========================================================
    // SẮP XẾP
    // ========================================================

    @Override
    @GetMapping("/sort/id-asc")
    public ResponseEntity<List<Student>> sortIdAsc() {
        return ResponseEntity.ok(
                studentService.findAll(Sort.by("studentId").ascending())
        );
    }

    @Override
    @GetMapping("/sort/id-desc")
    public ResponseEntity<List<Student>> sortIdDesc() {
        return ResponseEntity.ok(
                studentService.findAll(Sort.by("studentId").descending())
        );
    }

    @Override
    @GetMapping("/sort/name-asc")
    public ResponseEntity<List<Student>> sortNameAsc() {
        return ResponseEntity.ok(
                studentService.findAll(Sort.by("studentName").ascending())
        );
    }

    @Override
    @GetMapping("/sort")
    public ResponseEntity<List<Student>> sortStudents(
            @RequestParam(defaultValue = "studentId") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        Sort sort = "desc".equalsIgnoreCase(direction)
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        return ResponseEntity.ok(
                studentService.findAll(sort)
        );
    }

    // ========================================================
    // PHÂN TRANG
    // ========================================================

    @Override
    @GetMapping("/page")
    public ResponseEntity<Page<Student>> getStudentsPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size,
            @RequestParam(defaultValue = "studentId") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        Sort sort = "desc".equalsIgnoreCase(direction)
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(studentService.findAll(pageable));
    }

    @Override
    @GetMapping("/search/page")
    public ResponseEntity<Page<Student>> searchStudentsPaged(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size,
            @RequestParam(defaultValue = "studentId") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        Sort sort = "desc".equalsIgnoreCase(direction)
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(studentService.searchByKeywordQuery(keyword, pageable));
    }

    @Override
    @GetMapping("/department/page")
    public ResponseEntity<Page<Student>> getStudentsByDepartmentPaged(
            @RequestParam String name,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {

        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(studentService.findByDepartmentQuery(name, pageable));
    }

    @Override
    @GetMapping({"/department", "/by-department"})
    public ResponseEntity<List<Student>> findByDepartment(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String department) {

        String deptName = (name != null && !name.isBlank()) ? name : department;
        return ResponseEntity.ok(
                studentService.findByDepartmentQuery(deptName != null ? deptName.trim() : "")
        );
    }

    @Override
    @GetMapping("/search")
    public ResponseEntity<List<Student>> search(
            @RequestParam String keyword) {

        return ResponseEntity.ok(
                studentService.searchByKeywordQuery(keyword)
        );
    }

    @Override
    @GetMapping("/check-email")
    public ResponseEntity<Boolean> checkEmail(
            @RequestParam String email) {

        return ResponseEntity.ok(
                studentService.existsByEmail(email)
        );
    }

    private void resolveDepartment(Student student) {
        if (student.getDepartment() == null) {
            return;
        }

        String departmentName = student.getDepartment().getDepartmentName();
        if (departmentName == null || departmentName.trim().isEmpty()) {
            student.setDepartment(null);
            return;
        }

        TypedQuery<Department> query = entityManager.createQuery(
                "SELECT d FROM Department d WHERE LOWER(d.departmentName) = LOWER(:name)",
                Department.class
        );
        query.setParameter("name", departmentName.trim());

        List<Department> departments = query.getResultList();
        if (departments.isEmpty()) {
            throw new IllegalArgumentException("Không tìm thấy khoa: " + departmentName);
        }

        student.setDepartment(departments.get(0));
    }
}
