package com.example.jiraiya.service.impl;

import com.example.jiraiya.dao.IUserInfoDao;
import com.example.jiraiya.entity.UserInfo;
import com.example.jiraiya.exception.ValidationException;
import com.example.jiraiya.service.UserInfoService;
import com.example.jiraiya.wrapper.UserInfoWrapper;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.CollectionUtils;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class UserInfoServiceImpl implements UserInfoService {

    private static final Logger logger = LogManager.getLogger(UserInfoServiceImpl.class);

    public static final String REJECTED = "REJECTED";
    public static final String STATUS = "status";
    public static final String SUCCESS = "success";
    public static final String NO_USER_WITH_SUCH_ID = "No user found with such id";
    public static final String ID_FIELD_CANNOT_BE_EMPTY = "Id field cannot be empty";

    @Autowired
    private IUserInfoDao userInfoDao;

    // Danh sách tổ chức giả lập cho hệ thống User Management (UM)
    private final List<String> mockUmOrganizations = new CopyOnWriteArrayList<>();

    @Override
    @Transactional
    public Map<String, String> update(UserInfoWrapper userInfoWrapper) {
        logger.info("userInfoWrapper is :{}", userInfoWrapper);
        if (userInfoWrapper.getId() != null) {
            UserInfo userInfo = userInfoDao.findByPk(userInfoWrapper.getId());
            if (userInfo != null) {

                if (userInfoWrapper.getStatus().equals(REJECTED)) {
                    userInfo.setStatus(REJECTED);
                    userInfoDao.update(userInfo);
                    return Map.of(STATUS, SUCCESS);
                } else {
                    List<String> orgList = getOrganizationList(userInfoWrapper);
                    if (CollectionUtils.isEmpty(orgList) || !orgList.contains(userInfo.getOrganisation())) {
                        createOrganizationUM(userInfoWrapper);
                    }
                    return createUserUM(userInfoWrapper, userInfo);
                }
            } else
                throw new ValidationException(NO_USER_WITH_SUCH_ID);
        } else {
            throw new ValidationException(ID_FIELD_CANNOT_BE_EMPTY);
        }
    }

    @Override
    public List<String> getOrganizationList(UserInfoWrapper userInfoWrapper) {
        logger.info("Getting organization list from UM for wrapper: {}", userInfoWrapper != null ? userInfoWrapper.getOrganisation() : null);
        return new ArrayList<>(mockUmOrganizations);
    }

    @Override
    public void createOrganizationUM(UserInfoWrapper userInfoWrapper) {
        String org = userInfoWrapper != null ? userInfoWrapper.getOrganisation() : null;
        logger.info("Creating organization in UM: {}", org);
        if (org != null && !org.isBlank() && !mockUmOrganizations.contains(org)) {
            mockUmOrganizations.add(org);
        }
    }

    @Override
    public Map<String, String> createUserUM(UserInfoWrapper userInfoWrapper, UserInfo userInfo) {
        logger.info("Creating user in UM: {} for userInfo: {}", userInfoWrapper != null ? userInfoWrapper.getUsername() : null, userInfo != null ? userInfo.getId() : null);
        if (userInfo != null) {
            userInfo.setStatus(userInfoWrapper.getStatus() != null ? userInfoWrapper.getStatus() : "APPROVED");
            if (userInfoWrapper.getOrganisation() != null) {
                userInfo.setOrganisation(userInfoWrapper.getOrganisation());
            }
            userInfoDao.update(userInfo);
        }
        return Map.of(STATUS, SUCCESS, "user", userInfo != null ? userInfo.getUsername() : "");
    }

    @Override
    public UserInfo create(UserInfoWrapper userInfoWrapper) {
        UserInfo userInfo = new UserInfo(
                userInfoWrapper.getId(),
                userInfoWrapper.getUsername(),
                userInfoWrapper.getEmail(),
                userInfoWrapper.getOrganisation(),
                userInfoWrapper.getStatus() != null ? userInfoWrapper.getStatus() : "PENDING"
        );
        userInfo.setRole(userInfoWrapper.getRole());
        return userInfoDao.save(userInfo);
    }

    @Override
    public UserInfo getById(String id) {
        return userInfoDao.findByPk(id);
    }

    @Override
    public List<UserInfo> getAll() {
        return userInfoDao.findAll();
    }

    @Override
    public void delete(String id) {
        userInfoDao.deleteByPk(id);
    }
}
