package com.example.demo.dao;

import com.example.demo.entity.UserInfo;

public interface IUserInfoDao extends IGenericDao<String, UserInfo> {

    UserInfo findByPk(String id);

    UserInfo update(UserInfo userInfo);

    UserInfo save(UserInfo userInfo);
}
