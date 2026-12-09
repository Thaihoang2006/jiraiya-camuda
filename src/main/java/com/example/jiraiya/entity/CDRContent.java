package com.example.jiraiya.entity;

import jakarta.persistence.*;
import java.util.Date;
import java.util.UUID;

/**
 * Entity CDRContent: Đại diện cho Chuẩn Đầu Ra (CĐR) của học phần / chương trình đào tạo.
 * Khóa ngoại OBJECT_INFO_FK liên kết với học phần / môn học tương ứng.
 */
@Entity
@Table(name = "CDR_CONTENT")
public class CDRContent {

    @Id
    @Column(name = "ID", updatable = false, nullable = false)
    private String id;

    @Column(name = "CDR_NAME")
    private String cdrName;

    @Column(name = "CONTENT", length = 1000)
    private String content;

    @Column(name = "EVALUATION_CODE")
    private String evaluationCode;

    @Column(name = "LEVEL_CODE")
    private String levelCode;

    @Column(name = "OBJECT_INFO_FK")
    private String objectInfoId;

    @Column(name = "DELETED")
    private Boolean deleted;

    @Column(name = "CREATED_TIME")
    private Date creationTime;

    @Column(name = "MODIFIED_TIME")
    private Date modificationTime;

    public CDRContent() {
    }

    public CDRContent(String cdrName, String content, String objectInfoId) {
        this.cdrName = cdrName;
        this.content = content;
        this.objectInfoId = objectInfoId;
        this.deleted = false;
    }

    @PrePersist
    void onCreate() {
        if (this.id == null || this.id.isBlank()) {
            this.id = UUID.randomUUID().toString();
        }
        Date now = new Date();
        this.creationTime = now;
        this.modificationTime = now;
        if (this.deleted == null) {
            this.deleted = false;
        }
    }

    @PreUpdate
    void onUpdate() {
        this.modificationTime = new Date();
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getCdrName() {
        return cdrName;
    }

    public void setCdrName(String cdrName) {
        this.cdrName = cdrName;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public String getEvaluationCode() {
        return evaluationCode;
    }

    public void setEvaluationCode(String evaluationCode) {
        this.evaluationCode = evaluationCode;
    }

    public String getLevelCode() {
        return levelCode;
    }

    public void setLevelCode(String levelCode) {
        this.levelCode = levelCode;
    }

    public String getObjectInfoId() {
        return objectInfoId;
    }

    public void setObjectInfoId(String objectInfoId) {
        this.objectInfoId = objectInfoId;
    }

    public Boolean getDeleted() {
        return deleted;
    }

    public void setDeleted(Boolean deleted) {
        this.deleted = deleted;
    }

    public Date getCreationTime() {
        return creationTime;
    }

    public void setCreationTime(Date creationTime) {
        this.creationTime = creationTime;
    }

    public Date getModificationTime() {
        return modificationTime;
    }

    public void setModificationTime(Date modificationTime) {
        this.modificationTime = modificationTime;
    }

    @Override
    public String toString() {
        return "CDRContent{" +
                "id='" + id + '\'' +
                ", cdrName='" + cdrName + '\'' +
                ", content='" + content + '\'' +
                ", evaluationCode='" + evaluationCode + '\'' +
                ", levelCode='" + levelCode + '\'' +
                ", objectInfoId='" + objectInfoId + '\'' +
                ", deleted=" + deleted +
                '}';
    }
}
