package com.example.jiraiya.wrapper;

/**
 * Data Transfer Object (DTO) cho ClassInfo
 */
public class ClassInfoWrapper {

    private String id;
    private String appId;
    private String name;
    private String softwareType;
    private String domain;
    private String targetOperator;
    private String review;
    private Integer reviewCount;
    private Integer installationCount;
    private String iconPath;
    private String templateDetailId;

    public ClassInfoWrapper() {
    }

    public ClassInfoWrapper(String name, String domain) {
        this.name = name;
        this.domain = domain;
    }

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
}
