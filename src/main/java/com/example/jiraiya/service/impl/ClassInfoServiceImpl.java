package com.example.jiraiya.service.impl;

import com.example.jiraiya.dao.IClassInfoDao;
import com.example.jiraiya.entity.ClassInfo;
import com.example.jiraiya.exception.ValidationException;
import com.example.jiraiya.service.ClassInfoService;
import com.example.jiraiya.wrapper.ClassInfoWrapper;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Cài đặt nghiệp vụ ClassInfo theo mẫu của thầy tại d:\Hocj\web\ClassInfoServiceImpl.java
 */
@Service
@Transactional
public class ClassInfoServiceImpl implements ClassInfoService {

    private static final Logger logger = LogManager.getLogger(ClassInfoServiceImpl.class);

    private final IClassInfoDao classInfoDao;

    public ClassInfoServiceImpl(IClassInfoDao classInfoDao) {
        this.classInfoDao = classInfoDao;
    }

    @Override
    public ClassInfo create(ClassInfoWrapper wrapper) {
        if (wrapper == null) {
            throw new ValidationException("ClassInfoWrapper không được để trống!");
        }
        logger.info("Creating ClassInfo: {}", wrapper.getName());
        ClassInfo classInfo = new ClassInfo();
        mapWrapperToEntity(wrapper, classInfo);
        return classInfoDao.save(classInfo);
    }

    @Override
    public ClassInfo update(ClassInfoWrapper wrapper) {
        if (wrapper == null || wrapper.getId() == null) {
            throw new ValidationException("ClassInfoWrapper và ID không được để trống!");
        }
        logger.info("Updating ClassInfo: {}", wrapper.getId());
        ClassInfo existingClassInfo = classInfoDao.getById(wrapper.getId());
        if (existingClassInfo == null) {
            throw new ValidationException("Không tìm thấy ClassInfo với ID: " + wrapper.getId());
        }
        mapWrapperToEntity(wrapper, existingClassInfo);
        return classInfoDao.update(existingClassInfo);
    }

    @Override
    public void delete(String id) {
        if (id == null || id.isBlank()) {
            throw new ValidationException("ID không được để trống!");
        }
        logger.info("Deleting ClassInfo: {}", id);
        ClassInfo existing = classInfoDao.getById(id);
        if (existing != null) {
            existing.setDeleted(true);
            classInfoDao.update(existing);
        }
    }

    @Override
    public ClassInfo getById(String id) {
        if (id == null || id.isBlank()) {
            throw new ValidationException("ID không được để trống!");
        }
        logger.info("Getting ClassInfo by id: {}", id);
        return classInfoDao.getById(id);
    }

    @Override
    public ClassInfo getByName(String name) {
        if (name == null || name.isBlank()) {
            throw new ValidationException("Tên lớp học không được để trống!");
        }
        logger.info("Getting ClassInfo by name: {}", name);
        return classInfoDao.getByName(name);
    }

    @Override
    public List<ClassInfo> getAll() {
        logger.info("Getting all ClassInfo");
        return classInfoDao.getAll();
    }

    @Override
    public List<ClassInfo> getByDomain(String domain) {
        logger.info("Getting ClassInfo by domain: {}", domain);
        return classInfoDao.getByDomain(domain);
    }

    @Override
    public List<ClassInfo> search(String query, Integer lowerLimit, Integer upperLimit, String orderBy, String orderType) {
        logger.info("Searching ClassInfo with query: {}", query);
        if (lowerLimit == null) {
            lowerLimit = 0;
        }
        if (upperLimit == null) {
            upperLimit = 10;
        }
        return classInfoDao.search(query, lowerLimit, upperLimit, orderBy, orderType);
    }

    @Override
    public Integer getCount(String query) {
        logger.info("Getting ClassInfo count");
        return classInfoDao.getCount(query);
    }

    private void mapWrapperToEntity(ClassInfoWrapper wrapper, ClassInfo classInfo) {
        if (wrapper.getAppId() != null) {
            classInfo.setAppId(wrapper.getAppId());
        }
        if (wrapper.getName() != null) {
            classInfo.setName(wrapper.getName());
        }
        if (wrapper.getSoftwareType() != null) {
            classInfo.setSoftwareType(wrapper.getSoftwareType());
        }
        if (wrapper.getDomain() != null) {
            classInfo.setDomain(wrapper.getDomain());
        }
        if (wrapper.getTargetOperator() != null) {
            classInfo.setTargetOperator(wrapper.getTargetOperator());
        }
        if (wrapper.getReview() != null) {
            classInfo.setReview(wrapper.getReview());
        }
        classInfo.setReviewCount(wrapper.getReviewCount());
        classInfo.setInstallationCount(wrapper.getInstallationCount());
        if (wrapper.getIconPath() != null) {
            classInfo.setIconPath(wrapper.getIconPath());
        }
        if (wrapper.getTemplateDetailId() != null) {
            classInfo.setTemplateDetailId(wrapper.getTemplateDetailId());
        }
    }
}
