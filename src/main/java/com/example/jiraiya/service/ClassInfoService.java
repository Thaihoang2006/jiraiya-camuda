package com.example.jiraiya.service;

import com.example.jiraiya.entity.ClassInfo;
import com.example.jiraiya.wrapper.ClassInfoWrapper;

import java.util.List;

/**
 * Service quản lý thông tin lớp học (ClassInfo)
 */
public interface ClassInfoService {

    ClassInfo create(ClassInfoWrapper wrapper);

    ClassInfo update(ClassInfoWrapper wrapper);

    void delete(String id);

    ClassInfo getById(String id);

    ClassInfo getByName(String name);

    List<ClassInfo> getAll();

    List<ClassInfo> getByDomain(String domain);

    List<ClassInfo> search(String query, Integer lowerLimit, Integer upperLimit, String orderBy, String orderType);

    Integer getCount(String query);
}
