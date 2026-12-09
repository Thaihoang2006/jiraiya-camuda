package com.example.jiraiya.dao.impl;

import com.example.jiraiya.dao.ISecurityTestTemplateDao;
import com.example.jiraiya.entity.SecurityTestTemplate;
import com.example.jiraiya.hibernateDao.HibernateGenericDao;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.hibernate.Session;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class SecurityTestTemplateDaoImpl extends HibernateGenericDao<String, SecurityTestTemplate> implements ISecurityTestTemplateDao {

    private static final Logger logger = LogManager.getLogger(SecurityTestTemplateDaoImpl.class);

    public static final String USERAPP_ID = "userAppId";
    public static final String APP_ID = "appId";

    public SecurityTestTemplateDaoImpl(final EntityManager entityManager) {
        super(SecurityTestTemplate.class, entityManager);
    }

    @Override
    public List<SecurityTestTemplate> getSecurityTestList(String query, Integer lowerLimit, Integer upperLimit,
                                                         String orderBy, String orderType, String appId, String userAppId) {
        logger.info("Query for FIQL:{}", query);
        enableFilter(appId, userAppId);
        return search(query, upperLimit, lowerLimit, orderBy, orderType);
    }

    private void enableFilter(String appId, String userAppId) {
        Session session = (Session) getEntityManager().getDelegate();
        if (userAppId != null) {
            session.enableFilter("filterTestByUserAppId").setParameter(USERAPP_ID, userAppId);
        } else {
            session.enableFilter("filterTestByApplicationId").setParameter(APP_ID, appId);
        }
    }

    @Override
    public List<SecurityTestTemplate> search(String query, Integer upperLimit, Integer lowerLimit, String orderBy, String orderType) {
        logger.info("Searching SecurityTestTemplate with query: {}, lowerLimit: {}, upperLimit: {}, orderBy: {}, orderType: {}",
                query, lowerLimit, upperLimit, orderBy, orderType);

        StringBuilder jpql = new StringBuilder("SELECT s FROM SecurityTestTemplate s WHERE (s.deleted = false OR s.deleted IS NULL)");
        boolean hasQuery = (query != null && !query.trim().isEmpty() && !"null".equalsIgnoreCase(query.trim()));

        if (hasQuery) {
            jpql.append(" AND (LOWER(s.name) LIKE LOWER(:query) OR LOWER(s.description) LIKE LOWER(:query))");
        }

        if (orderBy != null && !orderBy.isBlank() && !"null".equalsIgnoreCase(orderBy.trim())) {
            String dir = "desc".equalsIgnoreCase(orderType) ? "DESC" : "ASC";
            jpql.append(" ORDER BY s.").append(orderBy.trim()).append(" ").append(dir);
        } else {
            jpql.append(" ORDER BY s.createdTime DESC");
        }

        TypedQuery<SecurityTestTemplate> q = getEntityManager().createQuery(jpql.toString(), SecurityTestTemplate.class);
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
    public SecurityTestTemplate save(SecurityTestTemplate template) {
        return create(template);
    }

    @Override
    public SecurityTestTemplate findByPk(String id) {
        return getByPk(id);
    }
}
