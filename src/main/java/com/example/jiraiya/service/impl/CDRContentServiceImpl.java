package com.example.jiraiya.service.impl;

import com.example.jiraiya.dao.ICDRContentDao;
import com.example.jiraiya.entity.CDRContent;
import com.example.jiraiya.exception.ValidationException;
import com.example.jiraiya.service.CDRContentService;
import com.example.jiraiya.wrapper.CDRContentWrapper;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class CDRContentServiceImpl implements CDRContentService {

    private static final Logger logger = LogManager.getLogger(CDRContentServiceImpl.class);

    private final ICDRContentDao cdrContentDao;

    public CDRContentServiceImpl(ICDRContentDao cdrContentDao) {
        this.cdrContentDao = cdrContentDao;
    }

    @Override
    public CDRContent create(CDRContentWrapper wrapper, String objectInfoId) {
        if (wrapper == null) {
            throw new ValidationException("CDRContentWrapper không được để trống (null)!");
        }

        CDRContent entity = new CDRContent();
        entity.setCdrName(wrapper.getCdrName());
        entity.setContent(wrapper.getContent());
        entity.setEvaluationCode(wrapper.getEvaluationCode());
        entity.setLevelCode(wrapper.getLevelCode());
        entity.setObjectInfoId(objectInfoId != null ? objectInfoId : wrapper.getObjectInfoId());
        entity.setDeleted(false);

        logger.info("Tạo mới CDRContent: {}, objectInfoId: {}", entity.getCdrName(), entity.getObjectInfoId());
        return cdrContentDao.save(entity);
    }

    @Override
    public List<CDRContent> getCDRContents(String query, Integer lowerLimit, Integer upperLimit, String orderBy, String orderType) {
        return cdrContentDao.getCDRContents(query, lowerLimit, upperLimit, orderBy, orderType);
    }

    @Override
    public Integer getCount(String query) {
        return cdrContentDao.getCDRContentsCount(query);
    }

    @Override
    public CDRContent getById(String id) {
        if (id == null || id.isBlank()) {
            throw new ValidationException("ID không được để trống!");
        }
        return cdrContentDao.findByPk(id);
    }

    @Override
    public void delete(String id) {
        if (id == null || id.isBlank()) {
            throw new ValidationException("ID không được để trống!");
        }
        CDRContent content = cdrContentDao.findByPk(id);
        if (content != null) {
            content.setDeleted(true);
            cdrContentDao.update(content);
        }
    }
}
