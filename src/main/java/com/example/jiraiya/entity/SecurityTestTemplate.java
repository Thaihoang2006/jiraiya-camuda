package com.example.jiraiya.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.Filter;
import org.hibernate.annotations.FilterDef;
import org.hibernate.annotations.FilterDefs;
import org.hibernate.annotations.Filters;
import org.hibernate.annotations.ParamDef;

import java.time.LocalDateTime;

@Entity
@Table(name = "SECURITY_TEST_TEMPLATE")
@FilterDefs({
        @FilterDef(name = "filterTestByUserAppId", parameters = @ParamDef(name = "userAppId", type = String.class)),
        @FilterDef(name = "filterTestByApplicationId", parameters = @ParamDef(name = "appId", type = String.class))
})
@Filters({
        @Filter(name = "filterTestByUserAppId", condition = "USER_APP_ID = :userAppId"),
        @Filter(name = "filterTestByApplicationId", condition = "APP_ID = :appId")
})
public class SecurityTestTemplate {

    @Id
    @Column(name = "ID", nullable = false)
    private String id;

    @Column(name = "NAME")
    private String name;

    @Column(name = "DESCRIPTION")
    private String description;

    @Column(name = "SEVERITY")
    private String severity;

    @Column(name = "APP_ID")
    private String appId;

    @Column(name = "USER_APP_ID")
    private String userAppId;

    @Column(name = "CREATED_TIME")
    private LocalDateTime createdTime = LocalDateTime.now();

    @Column(name = "DELETED")
    private Boolean deleted = false;

    public SecurityTestTemplate() {
    }

    public SecurityTestTemplate(String id, String name, String severity, String appId, String userAppId) {
        this.id = id;
        this.name = name;
        this.severity = severity;
        this.appId = appId;
        this.userAppId = userAppId;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getSeverity() {
        return severity;
    }

    public void setSeverity(String severity) {
        this.severity = severity;
    }

    public String getAppId() {
        return appId;
    }

    public void setAppId(String appId) {
        this.appId = appId;
    }

    public String getUserAppId() {
        return userAppId;
    }

    public void setUserAppId(String userAppId) {
        this.userAppId = userAppId;
    }

    public LocalDateTime getCreatedTime() {
        return createdTime;
    }

    public void setCreatedTime(LocalDateTime createdTime) {
        this.createdTime = createdTime;
    }

    public Boolean getDeleted() {
        return deleted;
    }

    public void setDeleted(Boolean deleted) {
        this.deleted = deleted;
    }
}
