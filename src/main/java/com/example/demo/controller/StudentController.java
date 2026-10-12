package com.example.demo.controller;

import com.example.demo.entity.Department;
import com.example.demo.entity.Student;
import com.example.demo.service.StudentService;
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
@RequestMapping("/api/students")
@CrossOrigin
public class StudentController {

    private final StudentService studentService;
    private final EntityManager entityManager;

    public StudentController(
            StudentService studentService,
            EntityManager entityManager) {

        this.studentService = studentService;
        this.entityManager = entityManager;
    }

    // ========================================================
    // LẤY TẤT CẢ SINH VIÊN (HỖ TRỢ SẮP XẾP ĐỘNG THEO BAELDUNG)
    // ========================================================

    @GetMapping
    public ResponseEntity<List<Student>> getAllStudents(
            @RequestParam(required = false) String sort,
            @RequestParam(required = false, defaultValue = "studentId") String sortBy,
            @RequestParam(required = false, defaultValue = "asc") String direction) {

        // 1. Nếu truyền tham số sort kiểu "id_desc", "id_asc", "name_asc", "name_desc" từ giao diện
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

        // 2. Sắp xếp động theo sortBy và direction (chuẩn REST API theo Baeldung)
        Sort dynamicSort = "desc".equalsIgnoreCase(direction)
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        return ResponseEntity.ok(studentService.findAll(dynamicSort));
    }

    // =========================
    // LẤY SINH VIÊN THEO ID
    // =========================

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
    // THÊM SINH VIÊN
    // =========================

    @PostMapping
    public ResponseEntity<?> createStudent(
            @RequestBody Student student) {

        try {

            resolveDepartment(student);

            Student savedStudent =
                    studentService.save(student);

            return ResponseEntity.ok(savedStudent);

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());

        } catch (Exception e) {

            return ResponseEntity
                    .internalServerError()
                    .body("Không thể thêm sinh viên: " + e.getMessage());
        }
    }

    // =========================
    // SỬA SINH VIÊN
    // =========================

    @PutMapping("/{id}")
    public ResponseEntity<?> updateStudent(
            @PathVariable Long id,
            @RequestBody Student student) {

        try {

            Student existingStudent =
                    studentService.getById(id);

            if (existingStudent == null) {
                return ResponseEntity.notFound().build();
            }

            student.setStudentId(id);

            resolveDepartment(student);

            Student updatedStudent =
                    studentService.update(student);

            return ResponseEntity.ok(updatedStudent);

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());

        } catch (Exception e) {

            return ResponseEntity
                    .internalServerError()
                    .body("Không thể cập nhật sinh viên: " + e.getMessage());
        }
    }

    // =========================
    // XÓA SINH VIÊN
    // =========================

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteStudent(
            @PathVariable Long id) {

        Student existingStudent =
                studentService.getById(id);

        if (existingStudent == null) {
            return ResponseEntity.notFound().build();
        }

        studentService.delete(id);

        return ResponseEntity.noContent().build();
    }

    // =========================
    // SẮP XẾP ID TĂNG
    // =========================

    @GetMapping("/sort/id/asc")
    public ResponseEntity<List<Student>> sortIdAsc() {

        return ResponseEntity.ok(
                studentService.findAllByOrderByIdAsc()
        );
    }

    // =========================
    // SẮP XẾP ID GIẢM
    // =========================

    @GetMapping("/sort/id/desc")
    public ResponseEntity<List<Student>> sortIdDesc() {

        return ResponseEntity.ok(
                studentService.findAllByOrderByIdDesc()
        );
    }

    // =========================
    // SẮP XẾP TÊN A-Z
    // =========================

    @GetMapping("/sort/name/asc")
    public ResponseEntity<List<Student>> sortNameAsc() {

        return ResponseEntity.ok(
                studentService.findAllByOrderByNameAsc()
        );
    }

    // ========================================================
    // SẮP XẾP ĐỘNG THEO SORT (Baeldung)
    // Ví dụ: GET /api/students/sort?sortBy=studentName&direction=asc
    //        GET /api/students/sort?sortBy=studentId&direction=desc
    // ========================================================

    @GetMapping("/sort")
    public ResponseEntity<List<Student>> sortStudents(
            @RequestParam(defaultValue = "studentId") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        Sort sort = "desc".equalsIgnoreCase(direction)
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        return ResponseEntity.ok(studentService.findAll(sort));
    }

    // ========================================================
    // PHÂN TRANG VÀ SẮP XẾP (Page<Student> - Baeldung)
    // Ví dụ: GET /api/students/page?page=0&size=5&sortBy=studentId&direction=asc
    // ========================================================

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

    // ========================================================
    // PHÂN TRANG TÌM KIẾM THEO TỪ KHÓA (Page<Student>)
    // Ví dụ: GET /api/students/search/page?keyword=Nguyen&page=0&size=5
    // ========================================================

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

    // ========================================================
    // PHÂN TRANG THEO KHOA (Page<Student>)
    // Ví dụ: GET /api/students/department/page?name=CNTT&page=0&size=5
    // ========================================================

    @GetMapping("/department/page")
    public ResponseEntity<Page<Student>> getStudentsByDepartmentPaged(
            @RequestParam String name,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {

        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(studentService.findByDepartmentQuery(name, pageable));
    }

    // =========================
    // TÌM THEO KHOA
    // =========================

    @GetMapping({"/department", "/by-department"})
    public ResponseEntity<List<Student>> findByDepartment(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String department) {

        String deptName = (name != null && !name.isBlank()) ? name : department;
        return ResponseEntity.ok(
                studentService.findByDepartmentQuery(deptName != null ? deptName.trim() : "")
        );
    }

    // =========================
    // TÌM KIẾM
    // =========================

    @GetMapping("/search")
    public ResponseEntity<List<Student>> search(
            @RequestParam String keyword) {

        return ResponseEntity.ok(
                studentService.searchByKeywordQuery(keyword)
        );
    }

    // =========================
    // KIỂM TRA EMAIL
    // =========================

    @GetMapping("/check-email")
    public ResponseEntity<Boolean> checkEmail(
            @RequestParam String email) {

        return ResponseEntity.ok(
                studentService.existsByEmail(email)
        );
    }

    // =========================
    // TÌM DEPARTMENT
    // =========================

    private void resolveDepartment(Student student) {

        if (student.getDepartment() == null) {
            return;
        }

        String departmentName =
                student.getDepartment().getDepartmentName();

        if (departmentName == null ||
                departmentName.trim().isEmpty()) {

            student.setDepartment(null);
            return;
        }

        TypedQuery<Department> query =
                entityManager.createQuery(
                        "SELECT d FROM Department d " +
                                "WHERE LOWER(d.departmentName) = LOWER(:name)",
                        Department.class
                );

        query.setParameter(
                "name",
                departmentName.trim()
        );

        List<Department> departments =
                query.getResultList();

        if (departments.isEmpty()) {

            throw new IllegalArgumentException(
                    "Không tìm thấy khoa: " + departmentName
            );
        }

        student.setDepartment(
                departments.get(0)
        );
    }
}