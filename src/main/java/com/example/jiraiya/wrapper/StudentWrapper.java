package com.example.jiraiya.wrapper;

import io.swagger.annotations.ApiModel;
import io.swagger.annotations.ApiModelProperty;

import java.time.LocalDate;

/**
 * Data Transfer Object (DTO) cho thông tin Sinh viên.
 */
@ApiModel(description = "DTO truyền nhận dữ liệu Sinh viên")
public class StudentWrapper {

    @ApiModelProperty(value = "ID Sinh viên", example = "1")
    private Long studentId;

    @ApiModelProperty(value = "Họ và tên sinh viên", example = "Nguyễn Văn A", required = true)
    private String studentName;

    @ApiModelProperty(value = "Ngày sinh", example = "2003-05-15", required = true)
    private LocalDate dob;

    @ApiModelProperty(value = "Địa chỉ email", example = "vana@example.com")
    private String email;

    @ApiModelProperty(value = "ID Khoa / Viện", example = "1")
    private Long departmentId;

    @ApiModelProperty(value = "Tên Khoa / Viện", example = "Công nghệ thông tin")
    private String departmentName;

    public StudentWrapper() {
    }

    public StudentWrapper(Long studentId, String studentName, LocalDate dob, String email, Long departmentId, String departmentName) {
        this.studentId = studentId;
        this.studentName = studentName;
        this.dob = dob;
        this.email = email;
        this.departmentId = departmentId;
        this.departmentName = departmentName;
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public LocalDate getDob() {
        return dob;
    }

    public void setDob(LocalDate dob) {
        this.dob = dob;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Long getDepartmentId() {
        return departmentId;
    }

    public void setDepartmentId(Long departmentId) {
        this.departmentId = departmentId;
    }

    public String getDepartmentName() {
        return departmentName;
    }

    public void setDepartmentName(String departmentName) {
        this.departmentName = departmentName;
    }
}
