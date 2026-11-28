package com.example.demo.service;

import com.example.demo.entity.CDRContent;
import com.example.demo.wrapper.CDRContentWrapper;

import java.util.List;

/**
 * Service quản lý Chuẩn Đầu Ra (CĐR) của học phần
 */
public interface CDRContentService {

    CDRContent create(CDRContentWrapper wrapper, String objectInfoId);

    List<CDRContent> getCDRContents(String query, Integer lowerLimit, Integer upperLimit, String orderBy, String orderType);

    Integer getCount(String query);

    CDRContent getById(String id);

    void delete(String id);
}
