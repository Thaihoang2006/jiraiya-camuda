package com.example.jiraiya.hibernateDao;

import jakarta.persistence.EntityManager;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Interface Generic DAO mở rộng toàn diện (Enterprise Generic DAO Pattern).
 * Cung cấp đầy đủ các thao tác:
 * - CRUD đơn bản ghi & kiểm tra tồn tại
 * - Thao tác hàng loạt (Batch / Bulk Operations)
 * - Truy vấn linh hoạt theo trường dữ liệu (Field-based queries)
 * - Truy vấn JPQL / HQL nâng cao có phân trang
 * - Thực thi Native SQL Query & Update
 * - Phân trang và sắp xếp (Spring Data Sort, Pageable & QueryObject)
 * - Quản lý chu trình sống phiên làm việc (Session/EntityManager: flush, clear, detach, refresh)
 *
 * @param <Pk>     Kiểu dữ liệu của khóa chính (Primary Key)
 * @param <Entity> Kiểu dữ liệu của thực thể (Entity)
 */
public interface IGenericDao<Pk, Entity> {

    // ========================================================
    // 1. CÁC THAO TÁC CRUD ĐƠN LẺ & KIỂM TRA TỒN TẠI
    // ========================================================

    Entity create(Entity anEntity);

    Entity update(Entity anEntity);

    Entity saveOrUpdate(Entity anEntity);

    void delete(Entity anEntity);

    void deleteByPk(Pk id);

    Entity getByPk(Pk id);

    Optional<Entity> findById(Pk id);

    boolean existsById(Pk id);

    long count();

    // ========================================================
    // 2. CÁC THAO TÁC HÀNG LOẠT (BATCH / BULK OPERATIONS)
    // ========================================================

    List<Entity> createAll(Collection<Entity> entities);

    List<Entity> updateAll(Collection<Entity> entities);

    void deleteAll(Collection<Entity> entities);

    void deleteByPkList(Collection<Pk> ids);

    List<Entity> findAllById(Iterable<Pk> ids);

    // ========================================================
    // 3. TRUY VẤN LINH HOẠT THEO TRƯỜNG DỮ LIỆU (FIELD-BASED QUERIES)
    // ========================================================

    List<Entity> findByField(String fieldName, Object value);

    Optional<Entity> findOneByField(String fieldName, Object value);

    List<Entity> findByFieldList(String fieldName, Collection<?> values);

    long countByField(String fieldName, Object value);

    boolean existsByField(String fieldName, Object value);

    int deleteByField(String fieldName, Object value);

    List<Entity> findByProperties(Map<String, Object> properties);

    // ========================================================
    // 4. TRUY VẤN HQL / JPQL NÂNG CAO
    // ========================================================

    List<Entity> findByJpql(String jpql, Map<String, Object> params);

    List<Entity> findByJpql(String jpql, Map<String, Object> params, Pageable pageable);

    Optional<Entity> findOneByJpql(String jpql, Map<String, Object> params);

    int executeJpqlUpdate(String jpql, Map<String, Object> params);

    Long countByJpql(String jpql, Map<String, Object> params);

    // ========================================================
    // 5. NATIVE SQL QUERIES
    // ========================================================

    List<?> executeNativeQuery(String sql, Object... params);

    int executeNativeUpdate(String sql, Object... params);

    // ========================================================
    // 6. PHÂN TRANG VÀ SẮP XẾP (PAGINATION & SORTING)
    // ========================================================

    List<Entity> findAll();

    List<Entity> findAll(Sort sort);

    Page<Entity> findAll(Pageable pageable);

    Page<Entity> findAll(QueryObject queryObject);

    // ========================================================
    // 7. QUẢN LÝ PHIÊN VÀ BỘ NHỚ ĐỆM (SESSION & CACHE)
    // ========================================================

    void flush();

    void clear();

    void detach(Entity anEntity);

    void refresh(Entity anEntity);

    EntityManager getEntityManager();

    Class<Entity> getType();
}
