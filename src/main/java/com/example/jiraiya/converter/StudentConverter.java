package com.example.jiraiya.converter;

import com.example.jiraiya.entity.Department;
import com.example.jiraiya.entity.Student;
import com.example.jiraiya.wrapper.StudentWrapper;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Bộ chuyển đổi dữ liệu hai chiều giữa Entity Student và DTO StudentWrapper.
 */
@Component
public class StudentConverter {

    /**
     * Chuyển đổi từ DTO StudentWrapper sang Entity Student mới.
     */
    public Student toEntity(StudentWrapper wrapper) {
        if (wrapper == null) {
            return null;
        }
        Student entity = new Student();
        updateEntity(entity, wrapper);
        return entity;
    }

    /**
     * Cập nhật Entity có sẵn từ DTO StudentWrapper.
     */
    public Student toEntity(StudentWrapper wrapper, Student existingEntity) {
        if (wrapper == null) {
            return existingEntity;
        }
        if (existingEntity == null) {
            existingEntity = new Student();
        }
        updateEntity(existingEntity, wrapper);
        return existingEntity;
    }

    /**
     * Chuyển đổi từ Entity Student sang DTO StudentWrapper.
     */
    public StudentWrapper toWrapper(Student entity) {
        if (entity == null) {
            return null;
        }
        StudentWrapper wrapper = new StudentWrapper();
        wrapper.setStudentId(entity.getStudentId());
        wrapper.setStudentName(entity.getStudentName());
        wrapper.setDob(entity.getDob());
        wrapper.setEmail(entity.getEmail());
        if (entity.getDepartment() != null) {
            wrapper.setDepartmentId(entity.getDepartment().getDepartmentId());
            wrapper.setDepartmentName(entity.getDepartment().getDepartmentName());
        }
        return wrapper;
    }

    /**
     * Chuyển đổi danh sách Entity sang danh sách Wrapper.
     */
    public List<StudentWrapper> toWrapperList(List<Student> entityList) {
        if (entityList == null) {
            return Collections.emptyList();
        }
        List<StudentWrapper> wrappers = new ArrayList<>();
        for (Student entity : entityList) {
            if (entity != null) {
                wrappers.add(toWrapper(entity));
            }
        }
        return wrappers;
    }

    /**
     * Chuyển đổi danh sách Wrapper sang danh sách Entity.
     */
    public List<Student> toEntityList(List<StudentWrapper> wrapperList) {
        if (wrapperList == null) {
            return Collections.emptyList();
        }
        List<Student> entities = new ArrayList<>();
        for (StudentWrapper wrapper : wrapperList) {
            if (wrapper != null) {
                entities.add(toEntity(wrapper));
            }
        }
        return entities;
    }

    private void updateEntity(Student entity, StudentWrapper wrapper) {
        if (wrapper.getStudentId() != null) {
            entity.setStudentId(wrapper.getStudentId());
        }
        entity.setStudentName(wrapper.getStudentName());
        entity.setDob(wrapper.getDob());
        entity.setEmail(wrapper.getEmail());

        if (wrapper.getDepartmentName() != null || wrapper.getDepartmentId() != null) {
            Department dept = entity.getDepartment();
            if (dept == null) {
                dept = new Department();
            }
            if (wrapper.getDepartmentId() != null) {
                dept.setDepartmentId(wrapper.getDepartmentId());
            }
            if (wrapper.getDepartmentName() != null) {
                dept.setDepartmentName(wrapper.getDepartmentName());
            }
            entity.setDepartment(dept);
        }
    }
}
