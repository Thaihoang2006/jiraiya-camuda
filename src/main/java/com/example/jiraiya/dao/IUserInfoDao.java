package com.example.jiraiya.dao;

import com.example.jiraiya.entity.UserInfo;

public interface IUserInfoDao extends IGenericDao<String, UserInfo> {

    UserInfo findByPk(String id);

    UserInfo update(UserInfo userInfo);

    UserInfo save(UserInfo userInfo);
}
