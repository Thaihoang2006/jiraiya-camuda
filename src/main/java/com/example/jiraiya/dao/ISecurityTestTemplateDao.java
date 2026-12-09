package com.example.jiraiya.dao;

import com.example.jiraiya.entity.SecurityTestTemplate;

import java.util.List;

public interface ISecurityTestTemplateDao extends IGenericDao<String, SecurityTestTemplate> {

    List<SecurityTestTemplate> getSecurityTestList(String query, Integer lowerLimit, Integer upperLimit,
                                                  String orderBy, String orderType, String appId, String userAppId);

    List<SecurityTestTemplate> search(String query, Integer upperLimit, Integer lowerLimit, String orderBy, String orderType);

    SecurityTestTemplate save(SecurityTestTemplate template);

    SecurityTestTemplate findByPk(String id);
}
