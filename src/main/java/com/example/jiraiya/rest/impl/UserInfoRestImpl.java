package com.example.jiraiya.rest.impl;

import com.example.jiraiya.entity.UserInfo;
import com.example.jiraiya.rest.UserInfoRest;
import com.example.jiraiya.service.UserInfoService;
import com.example.jiraiya.wrapper.UserInfoWrapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/**
 * REST Service cho module UserInfo.
 * Tuân theo kiến trúc chuẩn: Tách Interface UserInfoRest và Implementation UserInfoRestImpl.
 */
@RestController
@RequestMapping("/api/user-info")
@CrossOrigin(origins = "*", maxAge = 3600)
public class UserInfoRestImpl implements UserInfoRest {

    private static final Logger logger = LoggerFactory.getLogger(UserInfoRestImpl.class);

    @Autowired
    private UserInfoService userInfoService;

    @Override
    public ResponseEntity<Map<String, String>> update(UserInfoWrapper userInfoWrapper) {
        logger.info("userInfoWrapper is :{}", userInfoWrapper);
        Map<String, String> response = userInfoService.update(userInfoWrapper);
        return ResponseEntity.ok(response);
    }

    @Override
    public ResponseEntity<List<UserInfo>> getAll() {
        logger.info("REST request to get all UserInfo");
        return ResponseEntity.ok(userInfoService.getAll());
    }

    @Override
    public ResponseEntity<UserInfo> create(UserInfoWrapper userInfoWrapper) {
        logger.info("REST request to create UserInfo: {}", userInfoWrapper);
        return ResponseEntity.ok(userInfoService.create(userInfoWrapper));
    }

    @Override
    public ResponseEntity<UserInfo> getById(String id) {
        logger.info("REST request to get UserInfo by id: {}", id);
        UserInfo info = userInfoService.getById(id);
        if (info == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(info);
    }
}
