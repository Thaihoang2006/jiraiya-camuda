package com.example.jiraiya.hibernateDao;

import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import jakarta.persistence.TypedQuery;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.support.SimpleJpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;


@Transactional
public class HibernateGenericDao<Pk, Entity>
        extends SimpleJpaRepository<Entity, Pk>
        implements IGenericDao<Pk, Entity> {

    private static final Logger logger = LogManager.getLogger(HibernateGenericDao.class);

    private final Class<Entity> type;
    private final EntityManager entityManager;

    public HibernateGenericDao(Class<Entity> type, EntityManager entityManager) {
        super(type, entityManager);
        this.type = type;
        this.entityManager = entityManager;
    }



    @Override
    public Entity create(Entity anEntity) {
        if (anEntity == null) {
            logger.warn("Cannot create a null entity.");
            throw new IllegalArgumentException("Cannot create null entity [" + type.getName() + "]");
        }
        return super.save(anEntity);
    }

    @Override
    public Entity update(Entity anEntity) {
        if (anEntity == null) {
            logger.warn("Cannot update a null entity.");
            throw new IllegalArgumentException("Cannot update null entity [" + type.getName() + "]");
        }
        return entityManager.merge(anEntity);
    }

    @Override
    public Entity saveOrUpdate(Entity anEntity) {
        if (anEntity == null) {
            logger.warn("Cannot save or update a null entity.");
            throw new IllegalArgumentException("Cannot save or update null entity [" + type.getName() + "]");
        }
        return super.save(anEntity);
    }

    @Override
    public void delete(Entity anEntity) {
        if (anEntity != null) {
            super.delete(anEntity);
        }
    }

    @Override
    public void deleteByPk(Pk id) {
        if (id == null) {
            return;
        }
        Entity entity = entityManager.find(type, id);
        if (entity != null) {
            entityManager.remove(entity);
        }
    }

    @Override
    public Entity getByPk(Pk id) {
        if (id == null) {
            return null;
        }
        return entityManager.find(type, id);
    }



    @Override
    public List<Entity> createAll(Collection<Entity> entities) {
        if (entities == null || entities.isEmpty()) {
            return Collections.emptyList();
        }
        return super.saveAll(entities);
    }

    @Override
    public List<Entity> updateAll(Collection<Entity> entities) {
        if (entities == null || entities.isEmpty()) {
            return Collections.emptyList();
        }
        List<Entity> result = new ArrayList<>();
        for (Entity entity : entities) {
            if (entity != null) {
                result.add(entityManager.merge(entity));
            }
        }
        return result;
    }

    @Override
    public void deleteAll(Collection<Entity> entities) {
        if (entities != null && !entities.isEmpty()) {
            super.deleteAll(entities);
        }
    }

    @Override
    public void deleteByPkList(Collection<Pk> ids) {
        if (ids != null && !ids.isEmpty()) {
            for (Pk id : ids) {
                if (id != null) {
                    deleteByPk(id);
                }
            }
        }
    }


    @Override
    public List<Entity> findByField(String fieldName, Object value) {
        String jpql = (value == null)
                ? "SELECT e FROM " + type.getSimpleName() + " e WHERE e." + fieldName + " IS NULL"
                : "SELECT e FROM " + type.getSimpleName() + " e WHERE e." + fieldName + " = :val";
        TypedQuery<Entity> query = entityManager.createQuery(jpql, type);
        if (value != null) {
            query.setParameter("val", value);
        }
        return query.getResultList();
    }

    @Override
    public Optional<Entity> findOneByField(String fieldName, Object value) {
        List<Entity> list = findByField(fieldName, value);
        return list.isEmpty() ? Optional.empty() : Optional.of(list.get(0));
    }

    @Override
    public List<Entity> findByFieldList(String fieldName, Collection<?> values) {
        if (values == null || values.isEmpty()) {
            return Collections.emptyList();
        }
        String jpql = "SELECT e FROM " + type.getSimpleName() + " e WHERE e." + fieldName + " IN :vals";
        TypedQuery<Entity> query = entityManager.createQuery(jpql, type);
        query.setParameter("vals", values);
        return query.getResultList();
    }

    @Override
    public long countByField(String fieldName, Object value) {
        String jpql = (value == null)
                ? "SELECT COUNT(e) FROM " + type.getSimpleName() + " e WHERE e." + fieldName + " IS NULL"
                : "SELECT COUNT(e) FROM " + type.getSimpleName() + " e WHERE e." + fieldName + " = :val";
        TypedQuery<Long> query = entityManager.createQuery(jpql, Long.class);
        if (value != null) {
            query.setParameter("val", value);
        }
        return query.getSingleResult();
    }

    @Override
    public boolean existsByField(String fieldName, Object value) {
        return countByField(fieldName, value) > 0;
    }

    @Override
    public int deleteByField(String fieldName, Object value) {
        String jpql = (value == null)
                ? "DELETE FROM " + type.getSimpleName() + " e WHERE e." + fieldName + " IS NULL"
                : "DELETE FROM " + type.getSimpleName() + " e WHERE e." + fieldName + " = :val";
        Query query = entityManager.createQuery(jpql);
        if (value != null) {
            query.setParameter("val", value);
        }
        return query.executeUpdate();
    }

    @Override
    public List<Entity> findByProperties(Map<String, Object> properties) {
        if (properties == null || properties.isEmpty()) {
            return findAll();
        }
        StringBuilder jpql = new StringBuilder("SELECT e FROM ").append(type.getSimpleName()).append(" e WHERE ");
        int index = 0;
        for (Map.Entry<String, Object> entry : properties.entrySet()) {
            if (index > 0) {
                jpql.append(" AND ");
            }
            if (entry.getValue() == null) {
                jpql.append("e.").append(entry.getKey()).append(" IS NULL");
            } else {
                jpql.append("e.").append(entry.getKey()).append(" = :param_").append(index);
            }
            index++;
        }

        TypedQuery<Entity> query = entityManager.createQuery(jpql.toString(), type);
        index = 0;
        for (Map.Entry<String, Object> entry : properties.entrySet()) {
            if (entry.getValue() != null) {
                query.setParameter("param_" + index, entry.getValue());
            }
            index++;
        }
        return query.getResultList();
    }



    @Override
    public List<Entity> findByJpql(String jpql, Map<String, Object> params) {
        TypedQuery<Entity> query = entityManager.createQuery(jpql, type);
        if (params != null) {
            params.forEach(query::setParameter);
        }
        return query.getResultList();
    }

    @Override
    public List<Entity> findByJpql(String jpql, Map<String, Object> params, Pageable pageable) {
        TypedQuery<Entity> query = entityManager.createQuery(jpql, type);
        if (params != null) {
            params.forEach(query::setParameter);
        }
        if (pageable != null) {
            query.setFirstResult((int) pageable.getOffset());
            query.setMaxResults(pageable.getPageSize());
        }
        return query.getResultList();
    }

    @Override
    public Optional<Entity> findOneByJpql(String jpql, Map<String, Object> params) {
        TypedQuery<Entity> query = entityManager.createQuery(jpql, type);
        if (params != null) {
            params.forEach(query::setParameter);
        }
        query.setMaxResults(1);
        List<Entity> list = query.getResultList();
        return list.isEmpty() ? Optional.empty() : Optional.of(list.get(0));
    }

    @Override
    public int executeJpqlUpdate(String jpql, Map<String, Object> params) {
        Query query = entityManager.createQuery(jpql);
        if (params != null) {
            params.forEach(query::setParameter);
        }
        return query.executeUpdate();
    }

    @Override
    public Long countByJpql(String jpql, Map<String, Object> params) {
        TypedQuery<Long> query = entityManager.createQuery(jpql, Long.class);
        if (params != null) {
            params.forEach(query::setParameter);
        }
        return query.getSingleResult();
    }



    @Override
    public List<?> executeNativeQuery(String sql, Object... params) {
        Query query = entityManager.createNativeQuery(sql);
        if (params != null) {
            for (int i = 0; i < params.length; i++) {
                query.setParameter(i + 1, params[i]);
            }
        }
        return query.getResultList();
    }

    @Override
    public int executeNativeUpdate(String sql, Object... params) {
        Query query = entityManager.createNativeQuery(sql);
        if (params != null) {
            for (int i = 0; i < params.length; i++) {
                query.setParameter(i + 1, params[i]);
            }
        }
        return query.executeUpdate();
    }



    @Override
    public List<Entity> findAll() {
        return super.findAll();
    }

    @Override
    public List<Entity> findAll(Sort sort) {
        return super.findAll(sort);
    }

    @Override
    public Page<Entity> findAll(Pageable pageable) {
        return super.findAll(pageable);
    }

    @Override
    public Page<Entity> findAll(QueryObject queryObject) {
        if (queryObject == null) {
            return super.findAll(PageRequest.of(0, 10));
        }
        return super.findAll(queryObject.toPageable());
    }



    @Override
    public void flush() {
        entityManager.flush();
    }

    @Override
    public void clear() {
        entityManager.clear();
    }

    @Override
    public void detach(Entity anEntity) {
        if (anEntity != null) {
            entityManager.detach(anEntity);
        }
    }

    @Override
    public void refresh(Entity anEntity) {
        if (anEntity != null) {
            entityManager.refresh(anEntity);
        }
    }

    @Override
    public EntityManager getEntityManager() {
        return entityManager;
    }

    @Override
    public Class<Entity> getType() {
        return type;
    }
}