package com.example.jiraiya.rest;

import com.example.jiraiya.entity.Student;
import io.swagger.annotations.Api;
import io.swagger.annotations.SwaggerDefinition;
import io.swagger.annotations.Tag;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Api(tags = {"JiraiyaRest"})
@SwaggerDefinition(tags = {@Tag(name = "JiraiyaRest", description = "REST APIs for Jiraiya Agile Platform")})
public interface JiraiyaRest {

    @GetMapping
    ResponseEntity<List<Student>> getAllStudents(
            @RequestParam(required = false) String sort,
            @RequestParam(required = false, defaultValue = "studentId") String sortBy,
            @RequestParam(required = false, defaultValue = "asc") String direction);

    @GetMapping("/{id}")
    ResponseEntity<Student> getStudentById(@PathVariable("id") Long id);

    @PostMapping
    ResponseEntity<?> createStudent(@RequestBody Student student);

    @PutMapping("/{id}")
    ResponseEntity<?> updateStudent(@PathVariable("id") Long id, @RequestBody Student student);

    @DeleteMapping("/{id}")
    ResponseEntity<?> deleteStudent(@PathVariable("id") Long id);

    @GetMapping("/sort/id-asc")
    ResponseEntity<List<Student>> sortIdAsc();

    @GetMapping("/sort/id-desc")
    ResponseEntity<List<Student>> sortIdDesc();

    @GetMapping("/sort/name-asc")
    ResponseEntity<List<Student>> sortNameAsc();

    @GetMapping("/sort")
    ResponseEntity<List<Student>> sortStudents(
            @RequestParam(defaultValue = "studentId") String sortBy,
            @RequestParam(defaultValue = "asc") String direction);

    @GetMapping("/page")
    ResponseEntity<Page<Student>> getStudentsPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size,
            @RequestParam(defaultValue = "studentId") String sortBy,
            @RequestParam(defaultValue = "asc") String direction);

    @GetMapping("/search/page")
    ResponseEntity<Page<Student>> searchStudentsPaged(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size,
            @RequestParam(defaultValue = "studentId") String sortBy,
            @RequestParam(defaultValue = "asc") String direction);

    @GetMapping("/department/page")
    ResponseEntity<Page<Student>> getStudentsByDepartmentPaged(
            @RequestParam String name,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size);

    @GetMapping({"/department", "/by-department"})
    ResponseEntity<List<Student>> findByDepartment(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String department);

    @GetMapping("/search")
    ResponseEntity<List<Student>> search(@RequestParam String keyword);

    @GetMapping("/check-email")
    ResponseEntity<Boolean> checkEmail(@RequestParam String email);
}
