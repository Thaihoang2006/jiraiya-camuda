package com.example.jiraiya.dao.impl;

import com.example.jiraiya.dao.IClassInfoDao;
import com.example.jiraiya.entity.ClassInfo;
import com.example.jiraiya.hibernateDao.HibernateGenericDao;
import jakarta.persistence.EntityManager;
import jakarta.persistence.NoResultException;
import jakarta.persistence.TypedQuery;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.stereotype.Repository;

import java.util.Collections;
import java.util.List;

/**
 * Cài đặt DAO cho ClassInfo theo mẫu của thầy tại d:\Hocj\web\ClassInfoDaoImpl.java,
 * kế thừa trực tiếp HibernateGenericDao.
 */
@Repository
public class ClassInfoDaoImpl extends HibernateGenericDao<String, ClassInfo> implements IClassInfoDao {

    private static final Logger logger = LogManager.getLogger(ClassInfoDaoImpl.class);

    public ClassInfoDaoImpl(final EntityManager entityManager) {
        super(ClassInfo.class, entityManager);
    }

    @Override
    public ClassInfo save(ClassInfo classInfo) {
        logger.info("Saving ClassInfo: {}", classInfo.getName());
        return create(classInfo);
    }

    @Override
    public ClassInfo update(ClassInfo classInfo) {
        logger.info("Updating ClassInfo: {}", classInfo.getId());
        return super.update(classInfo);
    }

    @Override
    public void delete(String id) {
        logger.info("Deleting ClassInfo: {}", id);
        deleteByPk(id);
    }

    @Override
    public ClassInfo getById(String id) {
        logger.info("Getting ClassInfo by id: {}", id);
        try {
            return getEntityManager().find(ClassInfo.class, id);
        } catch (NoResultException e) {
            return null;
        }
    }

    @Override
    public ClassInfo getByName(String name) {
        logger.info("Getting ClassInfo by name: {}", name);
        try {
            TypedQuery<ClassInfo> query = getEntityManager()
                    .createQuery("SELECT c FROM ClassInfo c WHERE c.name = :name AND (c.deleted = false OR c.deleted IS NULL)", ClassInfo.class)
                    .setParameter("name", name);
            List<ClassInfo> list = query.getResultList();
            return list.isEmpty() ? null : list.get(0);
        } catch (NoResultException e) {
            return null;
        }
    }

    @Override
    public List<ClassInfo> getAll() {
        logger.info("Getting all ClassInfo");
        try {
            TypedQuery<ClassInfo> query = getEntityManager()
                    .createQuery("SELECT c FROM ClassInfo c WHERE (c.deleted = false OR c.deleted IS NULL) ORDER BY c.createdTime DESC", ClassInfo.class);
            return query.getResultList();
        } catch (NoResultException e) {
            return Collections.emptyList();
        }
    }

    @Override
    public List<ClassInfo> getByDomain(String domain) {
        logger.info("Getting ClassInfo by domain: {}", domain);
        try {
            TypedQuery<ClassInfo> query = getEntityManager()
                    .createQuery("SELECT c FROM ClassInfo c WHERE c.domain = :domain AND (c.deleted = false OR c.deleted IS NULL) ORDER BY c.createdTime DESC", ClassInfo.class)
                    .setParameter("domain", domain);
            return query.getResultList();
        } catch (NoResultException e) {
            return Collections.emptyList();
        }
    }

    @Override
    public List<ClassInfo> search(String query, Integer lowerLimit, Integer upperLimit, String orderBy, String orderType) {
        logger.info("Searching ClassInfo with query: {}, lowerLimit: {}, upperLimit: {}, orderBy: {}, orderType: {}",
                query, lowerLimit, upperLimit, orderBy, orderType);

        StringBuilder jpql = new StringBuilder("SELECT c FROM ClassInfo c WHERE (c.deleted = false OR c.deleted IS NULL)");
        boolean hasQuery = (query != null && !query.trim().isEmpty() && !"null".equalsIgnoreCase(query.trim()));

        if (hasQuery) {
            jpql.append(" AND (LOWER(c.name) LIKE LOWER(:query) OR LOWER(c.domain) LIKE LOWER(:query))");
        }

        if (orderBy != null && !orderBy.isBlank() && !"null".equalsIgnoreCase(orderBy.trim())) {
            String dir = "desc".equalsIgnoreCase(orderType) ? "DESC" : "ASC";
            jpql.append(" ORDER BY c.").append(orderBy.trim()).append(" ").append(dir);
        } else {
            jpql.append(" ORDER BY c.createdTime DESC");
        }

        TypedQuery<ClassInfo> q = getEntityManager().createQuery(jpql.toString(), ClassInfo.class);
        if (hasQuery) {
            q.setParameter("query", "%" + query.trim() + "%");
        }
        if (lowerLimit != null && lowerLimit >= 0) {
            q.setFirstResult(lowerLimit);
        }
        if (upperLimit != null && upperLimit > 0) {
            q.setMaxResults(upperLimit);
        }

        return q.getResultList();
    }

    @Override
    public Integer getCount(String query) {
        logger.info("Getting ClassInfo count");
        try {
            StringBuilder jpql = new StringBuilder("SELECT COUNT(c) FROM ClassInfo c WHERE (c.deleted = false OR c.deleted IS NULL)");
            boolean hasQuery = (query != null && !query.trim().isEmpty() && !"null".equalsIgnoreCase(query.trim()));
            if (hasQuery) {
                jpql.append(" AND (LOWER(c.name) LIKE LOWER(:query) OR LOWER(c.domain) LIKE LOWER(:query))");
            }
            TypedQuery<Long> countQuery = getEntityManager().createQuery(jpql.toString(), Long.class);
            if (hasQuery) {
                countQuery.setParameter("query", "%" + query.trim() + "%");
            }
            return countQuery.getSingleResult().intValue();
        } catch (NoResultException e) {
            return 0;
        }
    }
}
