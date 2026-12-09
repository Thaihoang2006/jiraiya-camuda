package com.example.jiraiya.service;

import com.example.jiraiya.entity.UserInfo;
import com.example.jiraiya.wrapper.UserInfoWrapper;

import java.util.List;
import java.util.Map;

public interface UserInfoService {

    Map<String, String> update(UserInfoWrapper userInfoWrapper);

    UserInfo create(UserInfoWrapper userInfoWrapper);

    UserInfo getById(String id);

    List<UserInfo> getAll();

    void delete(String id);

    List<String> getOrganizationList(UserInfoWrapper userInfoWrapper);

    void createOrganizationUM(UserInfoWrapper userInfoWrapper);

    Map<String, String> createUserUM(UserInfoWrapper userInfoWrapper, UserInfo userInfo);
}
