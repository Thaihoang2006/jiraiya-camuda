package com.example.jiraiya.converter;

import com.example.jiraiya.entity.ClassInfo;
import com.example.jiraiya.wrapper.ClassInfoWrapper;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Bộ chuyển đổi dữ liệu hai chiều giữa Entity ClassInfo và DTO ClassInfoWrapper.
 */
@Component
public class ClassInfoConverter {

    /**
     * Chuyển đổi từ DTO ClassInfoWrapper sang Entity ClassInfo mới.
     */
    public ClassInfo toEntity(ClassInfoWrapper wrapper) {
        if (wrapper == null) {
            return null;
        }
        ClassInfo entity = new ClassInfo();
        updateEntity(entity, wrapper);
        return entity;
    }

    /**
     * Cập nhật thông tin Entity có sẵn từ DTO ClassInfoWrapper.
     */
    public ClassInfo toEntity(ClassInfoWrapper wrapper, ClassInfo existingEntity) {
        if (wrapper == null) {
            return existingEntity;
        }
        if (existingEntity == null) {
            existingEntity = new ClassInfo();
        }
        updateEntity(existingEntity, wrapper);
        return existingEntity;
    }

    /**
     * Chuyển đổi từ Entity ClassInfo sang DTO ClassInfoWrapper.
     */
    public ClassInfoWrapper toWrapper(ClassInfo entity) {
        if (entity == null) {
            return null;
        }
        ClassInfoWrapper wrapper = new ClassInfoWrapper();
        wrapper.setId(entity.getId());
        wrapper.setAppId(entity.getAppId());
        wrapper.setName(entity.getName());
        wrapper.setSoftwareType(entity.getSoftwareType());
        wrapper.setDomain(entity.getDomain());
        wrapper.setTargetOperator(entity.getTargetOperator());
        wrapper.setReview(entity.getReview());
        wrapper.setReviewCount(entity.getReviewCount());
        wrapper.setInstallationCount(entity.getInstallationCount());
        wrapper.setIconPath(entity.getIconPath());
        wrapper.setTemplateDetailId(entity.getTemplateDetailId());
        return wrapper;
    }

    /**
     * Chuyển đổi danh sách Entity sang danh sách Wrapper.
     */
    public List<ClassInfoWrapper> toWrapperList(List<ClassInfo> entityList) {
        if (entityList == null) {
            return Collections.emptyList();
        }
        List<ClassInfoWrapper> wrappers = new ArrayList<>();
        for (ClassInfo entity : entityList) {
            if (entity != null) {
                wrappers.add(toWrapper(entity));
            }
        }
        return wrappers;
    }

    /**
     * Chuyển đổi danh sách Wrapper sang danh sách Entity.
     */
    public List<ClassInfo> toEntityList(List<ClassInfoWrapper> wrapperList) {
        if (wrapperList == null) {
            return Collections.emptyList();
        }
        List<ClassInfo> entities = new ArrayList<>();
        for (ClassInfoWrapper wrapper : wrapperList) {
            if (wrapper != null) {
                entities.add(toEntity(wrapper));
            }
        }
        return entities;
    }

    private void updateEntity(ClassInfo entity, ClassInfoWrapper wrapper) {
        if (wrapper.getId() != null) {
            entity.setId(wrapper.getId());
        }
        entity.setAppId(wrapper.getAppId());
        entity.setName(wrapper.getName());
        entity.setSoftwareType(wrapper.getSoftwareType());
        entity.setDomain(wrapper.getDomain());
        entity.setTargetOperator(wrapper.getTargetOperator());
        entity.setReview(wrapper.getReview());
        entity.setReviewCount(wrapper.getReviewCount());
        entity.setInstallationCount(wrapper.getInstallationCount());
        entity.setIconPath(wrapper.getIconPath());
        entity.setTemplateDetailId(wrapper.getTemplateDetailId());
    }
}
