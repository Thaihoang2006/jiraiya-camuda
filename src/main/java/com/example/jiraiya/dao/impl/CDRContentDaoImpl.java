package com.example.jiraiya.dao.impl;

import com.example.jiraiya.dao.ICDRContentDao;
import com.example.jiraiya.entity.CDRContent;
import com.example.jiraiya.hibernateDao.HibernateGenericDao;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Triển khai DAO cho CDRContent, kế thừa HibernateGenericDao
 */
@Repository
public class CDRContentDaoImpl extends HibernateGenericDao<String, CDRContent> implements ICDRContentDao {

    private static final Logger logger = LogManager.getLogger(CDRContentDaoImpl.class);

    public CDRContentDaoImpl(final EntityManager entityManager) {
        super(CDRContent.class, entityManager);
    }

    @Override
    public CDRContent save(CDRContent cdrContent) {
        logger.info("Saving CDRContent: {}", cdrContent.getCdrName());
        return create(cdrContent);
    }

    @Override
    public CDRContent findByPk(String id) {
        return super.getByPk(id);
    }

    @Override
    public List<CDRContent> getCDRContents(String query, Integer lowerLimit, Integer upperLimit, String orderBy, String orderType) {
        logger.info("getCDRContents query: {}, lowerLimit: {}, upperLimit: {}, orderBy: {}, orderType: {}",
                query, lowerLimit, upperLimit, orderBy, orderType);

        StringBuilder jpql = new StringBuilder("SELECT c FROM CDRContent c WHERE (c.deleted = false OR c.deleted IS NULL)");
        boolean hasQuery = (query != null && !query.trim().isEmpty() && !"null".equalsIgnoreCase(query.trim()));

        if (hasQuery) {
            jpql.append(" AND (LOWER(c.cdrName) LIKE LOWER(:query) OR LOWER(c.content) LIKE LOWER(:query))");
        }

        if (orderBy != null && !orderBy.isBlank() && !"null".equalsIgnoreCase(orderBy.trim())) {
            String dir = "desc".equalsIgnoreCase(orderType) ? "DESC" : "ASC";
            jpql.append(" ORDER BY c.").append(orderBy.trim()).append(" ").append(dir);
        } else {
            jpql.append(" ORDER BY c.creationTime DESC");
        }

        TypedQuery<CDRContent> q = getEntityManager().createQuery(jpql.toString(), CDRContent.class);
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
    public Integer getCDRContentsCount(String query) {
        StringBuilder jpql = new StringBuilder("SELECT COUNT(c) FROM CDRContent c WHERE (c.deleted = false OR c.deleted IS NULL)");
        boolean hasQuery = (query != null && !query.trim().isEmpty() && !"null".equalsIgnoreCase(query.trim()));

        if (hasQuery) {
            jpql.append(" AND (LOWER(c.cdrName) LIKE LOWER(:query) OR LOWER(c.content) LIKE LOWER(:query))");
        }

        TypedQuery<Long> q = getEntityManager().createQuery(jpql.toString(), Long.class);
        if (hasQuery) {
            q.setParameter("query", "%" + query.trim() + "%");
        }

        return q.getSingleResult().intValue();
    }

    @Override
    public List<CDRContent> getByObjectInfoId(String objectInfoId) {
        String jpql = "SELECT c FROM CDRContent c WHERE c.objectInfoId = :objectInfoId AND (c.deleted = false OR c.deleted IS NULL) ORDER BY c.creationTime ASC";
        TypedQuery<CDRContent> q = getEntityManager().createQuery(jpql, CDRContent.class);
        q.setParameter("objectInfoId", objectInfoId);
        return q.getResultList();
    }
}
