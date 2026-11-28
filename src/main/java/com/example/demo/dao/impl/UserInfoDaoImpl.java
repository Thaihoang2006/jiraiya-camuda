package com.example.demo.dao.impl;

import com.example.demo.dao.IUserInfoDao;
import com.example.demo.entity.UserInfo;
import com.example.demo.hibernateDao.HibernateGenericDao;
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
