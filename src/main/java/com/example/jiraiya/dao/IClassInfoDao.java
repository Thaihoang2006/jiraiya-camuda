package com.example.jiraiya.dao;

import com.example.jiraiya.entity.ClassInfo;
import com.example.jiraiya.hibernateDao.IGenericDao;

import java.util.List;

/**
 * Interface DAO cho ClassInfo, kế thừa IGenericDao
 */
public interface IClassInfoDao extends IGenericDao<String, ClassInfo> {

    ClassInfo save(ClassInfo classInfo);

    ClassInfo update(ClassInfo classInfo);

    void delete(String id);

    ClassInfo getById(String id);

    ClassInfo getByName(String name);

    List<ClassInfo> getAll();

    List<ClassInfo> getByDomain(String domain);

    List<ClassInfo> search(String query, Integer lowerLimit, Integer upperLimit, String orderBy, String orderType);

    Integer getCount(String query);
}
