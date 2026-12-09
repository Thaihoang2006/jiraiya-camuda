package com.example.jiraiya.entity;

import jakarta.persistence.*;
import java.util.Date;
import java.util.UUID;

/**
 * Entity ClassInfo: Ánh xạ bảng CLASS_INFO trong cơ sở dữ liệu MySQL.
 * Quản lý thông tin lớp học, môn học, chuyên ngành và số liệu liên quan.
 */
@Entity
@Table(name = "CLASS_INFO")
public class ClassInfo {

    @Id
    @Column(name = "ID", updatable = false, nullable = false)
    private String id;

    @Column(name = "APP_DETAIL_FK")
    private String appId;

    @Column(name = "NAME")
    private String name;

    @Column(name = "SOFTWARE_TYPE")
    private String softwareType;

    @Column(name = "DOMAIN")
    private String domain;

    @Column(name = "TARGET_OPERATOR")
    private String targetOperator;

    @Column(name = "REVIEW")
    private String review;

    @Column(name = "REVIEW_COUNT")
    private Integer reviewCount;

    @Column(name = "INSTALLATION_COUNT")
    private Integer installationCount;

    @Column(name = "ICON_PATH")
    private String iconPath;

    @Column(name = "TEMPLATE_DETAIL_ID")
    private String templateDetailId;

    @Column(name = "DELETED")
    private Boolean deleted;

    @Column(name = "CREATED_TIME")
    private Date createdTime;

    @Column(name = "MODIFIED_TIME")
    private Date modifiedTime;

    public ClassInfo() {
    }

    @PrePersist
    void onCreate() {
        if (this.id == null || this.id.isBlank()) {
            this.id = UUID.randomUUID().toString();
        }
        Date now = new Date();
        this.createdTime = now;
        this.modifiedTime = now;
        if (this.deleted == null) {
            this.deleted = false;
        }
    }

    @PreUpdate
    void onUpdate() {
        this.modifiedTime = new Date();
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getAppId() {
        return appId;
    }

    public void setAppId(String appId) {
        this.appId = appId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getSoftwareType() {
        return softwareType;
    }

    public void setSoftwareType(String softwareType) {
        this.softwareType = softwareType;
    }

    public String getDomain() {
        return domain;
    }

    public void setDomain(String domain) {
        this.domain = domain;
    }

    public String getTargetOperator() {
        return targetOperator;
    }

    public void setTargetOperator(String targetOperator) {
        this.targetOperator = targetOperator;
    }

    public String getReview() {
        return review;
    }

    public void setReview(String review) {
        this.review = review;
    }

    public Integer getReviewCount() {
        return reviewCount;
    }

    public void setReviewCount(Integer reviewCount) {
        this.reviewCount = reviewCount;
    }

    public Integer getInstallationCount() {
        return installationCount;
    }

    public void setInstallationCount(Integer installationCount) {
        this.installationCount = installationCount;
    }

    public String getIconPath() {
        return iconPath;
    }

    public void setIconPath(String iconPath) {
        this.iconPath = iconPath;
    }

    public String getTemplateDetailId() {
        return templateDetailId;
    }

    public void setTemplateDetailId(String templateDetailId) {
        this.templateDetailId = templateDetailId;
    }

    public Boolean getDeleted() {
        return deleted;
    }

    public void setDeleted(Boolean deleted) {
        this.deleted = deleted;
    }

    public Date getCreatedTime() {
        return createdTime;
    }

    public void setCreatedTime(Date createdTime) {
        this.createdTime = createdTime;
    }

    public Date getModifiedTime() {
        return modifiedTime;
    }

    public void setModifiedTime(Date modifiedTime) {
        this.modifiedTime = modifiedTime;
    }
}
