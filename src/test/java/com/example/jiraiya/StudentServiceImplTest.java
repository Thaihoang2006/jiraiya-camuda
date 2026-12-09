package com.example.jiraiya;

import com.example.jiraiya.entity.Department;
import com.example.jiraiya.entity.Student;
import com.example.jiraiya.service.StudentService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
public class StudentServiceImplTest {

    @Autowired
    private StudentService studentService;

    @Test
    void saveAndGetById_Success() {
        Department dept = new Department();
        dept.setDepartmentName("CNTT");

        Student student = new Student();
        student.setStudentName("Nguyen Van A");
        student.setEmail("nguyenvana" + System.currentTimeMillis() + "@gmail.com");
        student.setDepartment(dept);

        Student saved = studentService.save(student);
        assertNotNull(saved);
        assertNotNull(saved.getStudentId());

        Student found = studentService.getById(saved.getStudentId());
        assertNotNull(found);
        assertEquals("Nguyen Van A", found.getStudentName());
    }

    @Test
    void updateStudent_Success() {
        Student student = new Student();
        student.setStudentName("Tran Thi B");
        student.setEmail("tranthib" + System.currentTimeMillis() + "@gmail.com");
        Student saved = studentService.save(student);

        saved.setStudentName("Tran Thi B (Updated)");
        Student updated = studentService.update(saved);

        assertNotNull(updated);
        assertEquals("Tran Thi B (Updated)", updated.getStudentName());
    }

    @Test
    void deleteStudent_Success() {
        Student student = new Student();
        student.setStudentName("Le Van C");
        student.setEmail("levanc" + System.currentTimeMillis() + "@gmail.com");
        Student saved = studentService.save(student);
        Long id = saved.getStudentId();

        studentService.delete(id);
        Student found = studentService.getById(id);
        assertNull(found);
    }

    @Test
    void findAll_Success() {
        List<Student> list = studentService.findAll();
        assertNotNull(list);
    }

    @Test
    void findByDepartmentQuery_Success() {
        Department dept = new Department();
        dept.setDepartmentName("An Toan Thong Tin");

        Student student = new Student();
        student.setStudentName("Pham Van D");
        student.setEmail("phamvand" + System.currentTimeMillis() + "@gmail.com");
        student.setDepartment(dept);
        studentService.save(student);

        List<Student> list = studentService.findByDepartmentQuery("An Toan Thong Tin");
        assertNotNull(list);
    }

    @Test
    void searchByKeywordQuery_Success() {
        Student student = new Student();
        student.setStudentName("Hoang Van E");
        student.setEmail("hoangvane" + System.currentTimeMillis() + "@gmail.com");
        studentService.save(student);

        List<Student> list = studentService.searchByKeywordQuery("Hoang Van");
        assertNotNull(list);
    }

    @Test
    void existsByEmail_Success() {
        String email = "unique_test_" + System.currentTimeMillis() + "@gmail.com";
        Student student = new Student();
        student.setStudentName("Test Email");
        student.setEmail(email);
        studentService.save(student);

        boolean exists = studentService.existsByEmail(email);
        assertTrue(exists);
    }

    @Test
    void testFindAll_WithSortAndPageableAndCount() {
        org.springframework.data.domain.Sort sort = org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.ASC, "studentName");
        List<Student> sortedList = studentService.findAll(sort);
        assertNotNull(sortedList);

        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(0, 10, sort);
        org.springframework.data.domain.Page<Student> page = studentService.findAll(pageable);
        assertNotNull(page);

        List<Student> ascIdList = studentService.findAllByOrderByIdAsc();
        assertNotNull(ascIdList);

        List<Student> descIdList = studentService.findAllByOrderByIdDesc();
        assertNotNull(descIdList);

        List<Student> ascNameList = studentService.findAllByOrderByNameAsc();
        assertNotNull(ascNameList);
    }
}
