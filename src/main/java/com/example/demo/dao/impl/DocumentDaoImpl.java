package com.example.demo.dao.impl;

import com.example.demo.constant.CoreConstants;
import com.example.demo.dao.IDocumentDao;
import com.example.demo.entity.Document;
import com.example.demo.hibernateDao.HibernateGenericDao;
import jakarta.persistence.EntityManager;
import jakarta.persistence.NoResultException;
import jakarta.persistence.TypedQuery;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.hibernate.Session;
import org.springframework.stereotype.Repository;

import java.util.*;

/**
 * Lớp cài đặt DocumentDaoImpl.
 * Kế thừa HibernateGenericDao để tái sử dụng toàn bộ các phương thức mạnh mẽ:
 * findByJpql, findOneByJpql, executeJpqlUpdate, countByJpql, getByPk, findByProperties,...
 * Đồng thời tích hợp chuẩn Hibernate Filters và NamedQueries theo mẫu của thầy tại d:\Hocj\web\1.
 */
@Repository
public class DocumentDaoImpl extends HibernateGenericDao<String, Document> implements IDocumentDao {

    private static final Logger logger = LogManager.getLogger(DocumentDaoImpl.class);

    public DocumentDaoImpl(final EntityManager entityManager) {
        super(Document.class, entityManager);
    }

    // ========================================================
    // 1. CÁC PHƯƠNG THỨC GỐC CỦA THẦY TẠI D:\HOCJ\WEB\1
    // ========================================================

    @Override
    public Document findByPk(String id) {
        // Tái sử dụng trực tiếp getByPk của HibernateGenericDao
        return super.getByPk(id);
    }

    @Override
    public List<Document> getDoc(String query, Integer lowerLimit, Integer upperLimit, String orderBy, String orderType, String appId) {
        logger.info("Query for FIQL/Keyword:{}", query);
        enableFilter(appId);

        StringBuilder jpql = new StringBuilder(
                "SELECT d FROM Document d WHERE d.appId = :appId AND (d.deleted = false OR d.deleted IS NULL)"
        );

        if (query != null && !query.isBlank()) {
            jpql.append(" AND LOWER(d.name) LIKE LOWER(:query)");
        }

        if (orderBy != null && !orderBy.isBlank()) {
            String dir = "desc".equalsIgnoreCase(orderType) ? "DESC" : "ASC";
            jpql.append(" ORDER BY d.").append(orderBy).append(" ").append(dir);
        } else {
            jpql.append(" ORDER BY d.creationTime DESC");
        }

        TypedQuery<Document> q = getEntityManager().createQuery(jpql.toString(), Document.class);
        q.setParameter("appId", appId);

        if (query != null && !query.isBlank()) {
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

    private void enableFilter(String appId) {
        try {
            Session session = getEntityManager().unwrap(Session.class);
            if (session != null) {
                session.enableFilter("filterByAppId").setParameter("appId", appId);
            }
        } catch (Exception e) {
            logger.warn("Could not enable hibernate filter: {}", e.getMessage());
        }
    }

    @Override
    public Integer getDocCount(String query, String appId) {
        enableFilter(appId);
        StringBuilder jpql = new StringBuilder(
                "SELECT COUNT(d) FROM Document d WHERE d.appId = :appId AND (d.deleted = false OR d.deleted IS NULL)"
        );

        if (query != null && !query.isBlank()) {
            jpql.append(" AND LOWER(d.name) LIKE LOWER(:query)");
        }

        TypedQuery<Long> q = getEntityManager().createQuery(jpql.toString(), Long.class);
        q.setParameter("appId", appId);
        if (query != null && !query.isBlank()) {
            q.setParameter("query", "%" + query.trim() + "%");
        }

        return q.getSingleResult().intValue();
    }

    @Override
    public Document getDocumentName(String fileName, String appId) {
        logger.info("document name :{}", fileName);
        try {
            TypedQuery<Document> query = this.getEntityManager()
                    .createNamedQuery("getDocumentByName", Document.class)
                    .setParameter(CoreConstants.NAME, fileName)
                    .setParameter(CoreConstants.APP_ID, appId);
            return query.getSingleResult();
        } catch (NoResultException e) {
            return null;
        }
    }

    @Override
    public List<Document> getDocumentByAppId(String appId) {
        logger.info("Inside getDocumentByAppId appId :{}", appId);
        try {
            TypedQuery<Document> query = this.getEntityManager()
                    .createNamedQuery("getDocumentByAppId", Document.class)
                    .setParameter(CoreConstants.APP_ID, appId);
            return query.getResultList();
        } catch (IllegalStateException e) {
            return Collections.emptyList();
        }
    }

    // ========================================================
    // 2. CÁC PHƯƠNG THỨC MỞ RỘNG (TÁI SỬ DỤNG HIBERNATEGENERICDAO)
    // ========================================================

    @Override
    public Document findLatestVersion(String fileName, String appId) {
        logger.info("findLatestVersion for file: {} and appId: {}", fileName, appId);
        String jpql = "SELECT d FROM Document d WHERE d.name = :name AND d.appId = :appId AND (d.deleted = false OR d.deleted IS NULL) ORDER BY d.version DESC";
        Map<String, Object> params = new HashMap<>();
        params.put("name", fileName);
        params.put("appId", appId);

        // Tái sử dụng findOneByJpql từ HibernateGenericDao
        return super.findOneByJpql(jpql, params).orElse(null);
    }

    @Override
    public List<Document> findHistoryVersions(String fileName, String appId) {
        logger.info("findHistoryVersions for file: {} and appId: {}", fileName, appId);
        String jpql = "SELECT d FROM Document d WHERE d.name = :name AND d.appId = :appId AND (d.deleted = false OR d.deleted IS NULL) ORDER BY d.version DESC";
        Map<String, Object> params = new HashMap<>();
        params.put("name", fileName);
        params.put("appId", appId);

        // Tái sử dụng findByJpql từ HibernateGenericDao
        return super.findByJpql(jpql, params);
    }

    @Override
    public boolean existsByNameAndAppId(String fileName, String appId) {
        String jpql = "SELECT COUNT(d) FROM Document d WHERE d.name = :name AND d.appId = :appId AND (d.deleted = false OR d.deleted IS NULL) AND d.active = true";
        Map<String, Object> params = new HashMap<>();
        params.put("name", fileName);
        params.put("appId", appId);

        // Tái sử dụng countByJpql từ HibernateGenericDao
        Long count = super.countByJpql(jpql, params);
        return count != null && count > 0;
    }

    @Override
    public int softDelete(String id) {
        logger.info("Soft delete document by id: {}", id);
        String jpql = "UPDATE Document d SET d.deleted = true, d.modificationTime = :now WHERE d.id = :id";
        Map<String, Object> params = new HashMap<>();
        params.put("id", id);
        params.put("now", new Date());

        // Tái sử dụng executeJpqlUpdate từ HibernateGenericDao
        return super.executeJpqlUpdate(jpql, params);
    }

    @Override
    public int softDeleteByAppId(String appId) {
        logger.info("Soft delete all documents for appId: {}", appId);
        String jpql = "UPDATE Document d SET d.deleted = true, d.modificationTime = :now WHERE d.appId = :appId";
        Map<String, Object> params = new HashMap<>();
        params.put("appId", appId);
        params.put("now", new Date());

        // Tái sử dụng executeJpqlUpdate từ HibernateGenericDao
        return super.executeJpqlUpdate(jpql, params);
    }

    @Override
    public List<Document> findByOwner(String owner) {
        logger.info("findByOwner: {}", owner);
        Map<String, Object> properties = new HashMap<>();
        properties.put("owner", owner);
        properties.put("deleted", false);

        // Tái sử dụng findByProperties từ HibernateGenericDao
        return super.findByProperties(properties);
    }

    @Override
    public long countActiveByAppId(String appId) {
        String jpql = "SELECT COUNT(d) FROM Document d WHERE d.appId = :appId AND (d.deleted = false OR d.deleted IS NULL) AND d.active = true";
        Map<String, Object> params = Collections.singletonMap("appId", appId);

        // Tái sử dụng countByJpql từ HibernateGenericDao
        Long count = super.countByJpql(jpql, params);
        return count != null ? count : 0L;
    }

    @Override
    public List<Document> findActiveDocuments(String appId) {
        String jpql = "SELECT d FROM Document d WHERE d.appId = :appId AND (d.deleted = false OR d.deleted IS NULL) AND d.active = true ORDER BY d.creationTime DESC";
        Map<String, Object> params = Collections.singletonMap("appId", appId);

        // Tái sử dụng findByJpql từ HibernateGenericDao
        return super.findByJpql(jpql, params);
    }
}
