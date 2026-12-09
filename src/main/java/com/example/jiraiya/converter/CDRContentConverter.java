package com.example.jiraiya.converter;

import com.example.jiraiya.entity.CDRContent;
import com.example.jiraiya.wrapper.CDRContentWrapper;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Bộ chuyển đổi dữ liệu hai chiều giữa Entity CDRContent và DTO CDRContentWrapper.
 */
@Component
public class CDRContentConverter {

    /**
     * Chuyển đổi từ DTO CDRContentWrapper sang Entity CDRContent mới.
     */
    public CDRContent toEntity(CDRContentWrapper wrapper) {
        if (wrapper == null) {
            return null;
        }
        CDRContent entity = new CDRContent();
        updateEntity(entity, wrapper);
        return entity;
    }

    /**
     * Cập nhật Entity có sẵn từ DTO CDRContentWrapper.
     */
    public CDRContent toEntity(CDRContentWrapper wrapper, CDRContent existingEntity) {
        if (wrapper == null) {
            return existingEntity;
        }
        if (existingEntity == null) {
            existingEntity = new CDRContent();
        }
        updateEntity(existingEntity, wrapper);
        return existingEntity;
    }

    /**
     * Chuyển đổi từ Entity CDRContent sang DTO CDRContentWrapper.
     */
    public CDRContentWrapper toWrapper(CDRContent entity) {
        if (entity == null) {
            return null;
        }
        CDRContentWrapper wrapper = new CDRContentWrapper();
        wrapper.setId(entity.getId());
        wrapper.setCdrName(entity.getCdrName());
        wrapper.setContent(entity.getContent());
        wrapper.setEvaluationCode(entity.getEvaluationCode());
        wrapper.setLevelCode(entity.getLevelCode());
        wrapper.setObjectInfoId(entity.getObjectInfoId());
        return wrapper;
    }

    /**
     * Chuyển đổi danh sách Entity sang danh sách Wrapper.
     */
    public List<CDRContentWrapper> toWrapperList(List<CDRContent> entityList) {
        if (entityList == null) {
            return Collections.emptyList();
        }
        List<CDRContentWrapper> wrappers = new ArrayList<>();
        for (CDRContent entity : entityList) {
            if (entity != null) {
                wrappers.add(toWrapper(entity));
            }
        }
        return wrappers;
    }

    /**
     * Chuyển đổi danh sách Wrapper sang danh sách Entity.
     */
    public List<CDRContent> toEntityList(List<CDRContentWrapper> wrapperList) {
        if (wrapperList == null) {
            return Collections.emptyList();
        }
        List<CDRContent> entities = new ArrayList<>();
        for (CDRContentWrapper wrapper : wrapperList) {
            if (wrapper != null) {
                entities.add(toEntity(wrapper));
            }
        }
        return entities;
    }

    private void updateEntity(CDRContent entity, CDRContentWrapper wrapper) {
        if (wrapper.getId() != null) {
            entity.setId(wrapper.getId());
        }
        entity.setCdrName(wrapper.getCdrName());
        entity.setContent(wrapper.getContent());
        entity.setEvaluationCode(wrapper.getEvaluationCode());
        entity.setLevelCode(wrapper.getLevelCode());
        if (wrapper.getObjectInfoId() != null) {
            entity.setObjectInfoId(wrapper.getObjectInfoId());
        }
    }
}
