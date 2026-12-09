package com.example.jiraiya.converter;

import com.example.jiraiya.entity.User;
import com.example.jiraiya.wrapper.UserWrapper;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Bộ chuyển đổi dữ liệu hai chiều giữa Entity User và DTO UserWrapper.
 */
@Component
public class UserConverter {

    /**
     * Chuyển đổi từ DTO UserWrapper sang Entity User mới.
     */
    public User toEntity(UserWrapper wrapper) {
        if (wrapper == null) {
            return null;
        }
        User entity = new User();
        updateEntity(entity, wrapper);
        return entity;
    }

    /**
     * Cập nhật Entity có sẵn từ DTO UserWrapper.
     */
    public User toEntity(UserWrapper wrapper, User existingEntity) {
        if (wrapper == null) {
            return existingEntity;
        }
        if (existingEntity == null) {
            existingEntity = new User();
        }
        updateEntity(existingEntity, wrapper);
        return existingEntity;
    }

    /**
     * Chuyển đổi từ Entity User sang DTO UserWrapper.
     */
    public UserWrapper toWrapper(User entity) {
        if (entity == null) {
            return null;
        }
        UserWrapper wrapper = new UserWrapper();
        wrapper.setId(entity.getId());
        wrapper.setName(entity.getName());
        wrapper.setEmail(entity.getEmail());
        return wrapper;
    }

    /**
     * Chuyển đổi danh sách Entity sang danh sách Wrapper.
     */
    public List<UserWrapper> toWrapperList(List<User> entityList) {
        if (entityList == null) {
            return Collections.emptyList();
        }
        List<UserWrapper> wrappers = new ArrayList<>();
        for (User entity : entityList) {
            if (entity != null) {
                wrappers.add(toWrapper(entity));
            }
        }
        return wrappers;
    }

    /**
     * Chuyển đổi danh sách Wrapper sang danh sách Entity.
     */
    public List<User> toEntityList(List<UserWrapper> wrapperList) {
        if (wrapperList == null) {
            return Collections.emptyList();
        }
        List<User> entities = new ArrayList<>();
        for (UserWrapper wrapper : wrapperList) {
            if (wrapper != null) {
                entities.add(toEntity(wrapper));
            }
        }
        return entities;
    }

    private void updateEntity(User entity, UserWrapper wrapper) {
        if (wrapper.getId() != null) {
            entity.setId(wrapper.getId());
        }
        entity.setName(wrapper.getName());
        entity.setEmail(wrapper.getEmail());
    }
}
