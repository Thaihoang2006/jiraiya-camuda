package com.example.jiraiya.dao.impl;

import com.example.jiraiya.dao.IUserInfoDao;
import com.example.jiraiya.entity.UserInfo;
import com.example.jiraiya.hibernateDao.HibernateGenericDao;
import jakarta.persistence.EntityManager;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.stereotype.Repository;

@Repository
public class UserInfoDaoImpl extends HibernateGenericDao<String, UserInfo> implements IUserInfoDao {

    private static final Logger logger = LogManager.getLogger(UserInfoDaoImpl.class);

    public UserInfoDaoImpl(final EntityManager entityManager) {
        super(UserInfo.class, entityManager);
    }

    @Override
    public UserInfo findByPk(String id) {
        logger.info("Finding UserInfo by id: {}", id);
        return getByPk(id);
    }

    @Override
    public UserInfo update(UserInfo userInfo) {
        logger.info("Updating UserInfo: {}", userInfo != null ? userInfo.getId() : null);
        return super.update(userInfo);
    }

    @Override
    public UserInfo save(UserInfo userInfo) {
        logger.info("Saving UserInfo: {}", userInfo != null ? userInfo.getId() : null);
        return create(userInfo);
    }
}
