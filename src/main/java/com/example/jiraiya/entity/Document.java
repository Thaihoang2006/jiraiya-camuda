package com.example.jiraiya.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.Filter;
import org.hibernate.annotations.FilterDef;
import org.hibernate.annotations.FilterDefs;
import org.hibernate.annotations.Filters;
import org.hibernate.annotations.ParamDef;

import java.util.Date;
import java.util.UUID;

@FilterDefs(value = {
        @FilterDef(name = "filterByAppId", parameters = { @ParamDef(name = "appId", type = String.class) })
})
@Filters(value = {
        @Filter(name = "filterByAppId", condition = "APP_DETAIL_FK=:appId and DELETED=0")
})
@NamedQueries({
        @NamedQuery(
                name = "getDocumentByName",
                query = "SELECT d FROM Document d WHERE d.name = :name AND (d.deleted = false OR d.deleted IS NULL) AND d.active = true AND d.appId = :appId"
        ),
        @NamedQuery(
                name = "getDocumentByAppId",
                query = "SELECT d FROM Document d WHERE d.appId = :appId AND (d.deleted = false OR d.deleted IS NULL)"
        )
})
@Entity
@Table(name = "DOCUMENT")
public class Document {

    @Id
    @Column(name = "ID", updatable = false, nullable = false)
    private String id;

    @Column(name = "APP_DETAIL_FK")
    private String appId;

    @Column(name = "NAME")
    private String name;

    @Column(name = "PATH")
    private String path;

    @Column(name = "OWNER")
    private String owner;

    @Column(name = "VERSION")
    private Double version;

    @Column(name = "DELETED")
    private Boolean deleted;

    @Column(name = "CREATED_TIME")
    private Date creationTime;

    @Column(name = "MODIFIED_TIME")
    private Date modificationTime;

    @Column(name = "ACTIVE")
    private Boolean active;

    public Document() {
    }

    public Document(String appId, String name, String path, String owner) {
        this.appId = appId;
        this.name = name;
        this.path = path;
        this.owner = owner;
        this.version = 1.0;
    }

    @PrePersist
    void onCreate() {
        if (this.id == null || this.id.isBlank()) {
            this.id = UUID.randomUUID().toString();
        }
        Date now = new Date();
        this.setCreationTime(now);
        this.setModificationTime(now);
        this.deleted = false;
        this.active = true;
        if (this.version == null) {
            this.version = 1.0;
        }
    }

    @PreUpdate
    void onPersist() {
        this.setModificationTime(new Date());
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

    public String getPath() {
        return path;
    }

    public void setPath(String path) {
        this.path = path;
    }

    public String getOwner() {
        return owner;
    }

    public void setOwner(String owner) {
        this.owner = owner;
    }

    public Double getVersion() {
        return version;
    }

    public void setVersion(Double version) {
        this.version = version;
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

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }
}
