package com.example.jiraiya.dao;

import com.example.jiraiya.entity.CDRContent;
import com.example.jiraiya.hibernateDao.IGenericDao;

import java.util.List;

/**
 * Interface ICDRContentDao: Khai báo các thao tác CSDL cho chuẩn đầu ra (CDRContent)
 * Kế thừa toàn bộ hệ thống hàm của IGenericDao
 */
public interface ICDRContentDao extends IGenericDao<String, CDRContent> {

    CDRContent save(CDRContent cdrContent);

    CDRContent findByPk(String id);

    List<CDRContent> getCDRContents(String query, Integer lowerLimit, Integer upperLimit, String orderBy, String orderType);

    Integer getCDRContentsCount(String query);

    List<CDRContent> getByObjectInfoId(String objectInfoId);
}
