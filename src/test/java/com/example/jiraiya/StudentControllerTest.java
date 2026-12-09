package com.example.jiraiya;

import com.example.jiraiya.rest.JiraiyaRest;
import com.example.jiraiya.entity.Department;
import com.example.jiraiya.entity.Student;
import com.example.jiraiya.service.StudentService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
public class StudentControllerTest {

    @Autowired
    private JiraiyaRest studentController;

    @Autowired
    private StudentService studentService;

    @Test
    void getAllStudents_WithVariousSorts_Success() {
        ResponseEntity<List<Student>> r1 = studentController.getAllStudents("id_asc", "studentId", "asc");
        assertNotNull(r1.getBody());

        ResponseEntity<List<Student>> r2 = studentController.getAllStudents("id_desc", "studentId", "desc");
        assertNotNull(r2.getBody());

        ResponseEntity<List<Student>> r3 = studentController.getAllStudents("name_asc", "studentName", "asc");
        assertNotNull(r3.getBody());

        ResponseEntity<List<Student>> r4 = studentController.getAllStudents("name_desc", "studentName", "desc");
        assertNotNull(r4.getBody());

        ResponseEntity<List<Student>> r5 = studentController.getAllStudents(null, "studentName", "desc");
        assertNotNull(r5.getBody());
    }

    @Test
    void createUpdateGetDelete_Success() {
        Student s = new Student();
        s.setStudentName("Nguyen Test Controller");
        s.setEmail("test_ctrl_" + System.currentTimeMillis() + "@gmail.com");

        ResponseEntity<?> createRes = studentController.createStudent(s);
        assertEquals(200, createRes.getStatusCode().value());
        Student created = (Student) createRes.getBody();
        assertNotNull(created);
        Long id = created.getStudentId();

        ResponseEntity<Student> byId = studentController.getStudentById(id);
        assertEquals(200, byId.getStatusCode().value());

        created.setStudentName("Nguyen Updated Name");
        ResponseEntity<?> updateRes = studentController.updateStudent(id, created);
        assertEquals(200, updateRes.getStatusCode().value());

        ResponseEntity<?> deleteRes = studentController.deleteStudent(id);
        assertEquals(204, deleteRes.getStatusCode().value());
    }

    @Test
    void notFoundAndErrorCases() {
        ResponseEntity<Student> byIdNotFound = studentController.getStudentById(999999L);
        assertEquals(404, byIdNotFound.getStatusCode().value());

        Student notFoundStudent = new Student();
        notFoundStudent.setStudentName("Unknown");
        ResponseEntity<?> updateNotFound = studentController.updateStudent(999999L, notFoundStudent);
        assertEquals(404, updateNotFound.getStatusCode().value());

        ResponseEntity<?> deleteNotFound = studentController.deleteStudent(999999L);
        assertEquals(404, deleteNotFound.getStatusCode().value());

        // Create with invalid department name
        Student invalidDeptStudent = new Student();
        invalidDeptStudent.setStudentName("Invalid Dept");
        Department invalidDept = new Department();
        invalidDept.setDepartmentName("Khoa Khong Co Trong Database 999");
        invalidDeptStudent.setDepartment(invalidDept);

        ResponseEntity<?> badDeptRes = studentController.createStudent(invalidDeptStudent);
        assertEquals(400, badDeptRes.getStatusCode().value());

        // Create with blank department name
        Student blankDeptStudent = new Student();
        blankDeptStudent.setStudentName("Blank Dept");
        Department blankDept = new Department();
        blankDept.setDepartmentName("");
        blankDeptStudent.setDepartment(blankDept);

        ResponseEntity<?> blankDeptRes = studentController.createStudent(blankDeptStudent);
        assertEquals(200, blankDeptRes.getStatusCode().value());
    }

    @Test
    void extraSortAndPagingEndpoints() {
        assertNotNull(studentController.sortIdAsc().getBody());
        assertNotNull(studentController.sortIdDesc().getBody());
        assertNotNull(studentController.sortNameAsc().getBody());
        assertNotNull(studentController.sortStudents("studentId", "desc").getBody());
        assertNotNull(studentController.sortStudents("studentId", "asc").getBody());

        ResponseEntity<Page<Student>> paged = studentController.getStudentsPaged(0, 5, "studentId", "asc");
        assertNotNull(paged.getBody());

        ResponseEntity<Page<Student>> searchPaged = studentController.searchStudentsPaged("a", 0, 5, "studentId", "desc");
        assertNotNull(searchPaged.getBody());

        ResponseEntity<Page<Student>> deptPaged = studentController.getStudentsByDepartmentPaged("CNTT", 0, 5);
        assertNotNull(deptPaged.getBody());

        ResponseEntity<List<Student>> deptList1 = studentController.findByDepartment("CNTT", null);
        assertNotNull(deptList1.getBody());

        ResponseEntity<List<Student>> deptList2 = studentController.findByDepartment(null, "CNTT");
        assertNotNull(deptList2.getBody());

        ResponseEntity<List<Student>> searchList = studentController.search("a");
        assertNotNull(searchList.getBody());

        ResponseEntity<Boolean> checkEmail = studentController.checkEmail("non_existent_email@test.com");
        assertNotNull(checkEmail.getBody());
    }
}
