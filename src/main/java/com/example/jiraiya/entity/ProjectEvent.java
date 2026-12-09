package com.example.jiraiya.entity;

import jakarta.persistence.*;
import java.io.Serializable;
import java.util.Date;

/**
 * Entity ProjectEvent: Lịch trình, hạn chót (Deadline) và cuộc họp nhóm.
 */
@Entity
@Table(name = "PROJECT_EVENTS")
public class ProjectEvent implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @Column(name = "ID", nullable = false, length = 64)
    private String id;

    @Column(name = "PROJECT_ID", length = 64)
    private String projectId;

    @Column(name = "TITLE", nullable = false)
    private String title;

    @Column(name = "EVENT_DATE", length = 30)
    private String eventDate;

    @Column(name = "EVENT_TYPE", length = 30)
    private String eventType = "DEADLINE"; // "CLASS", "DEADLINE", "MEETING"

    @Column(name = "LOCATION")
    private String location;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "CREATED_AT")
    private Date createdAt = new Date();

    public ProjectEvent() {}

    public ProjectEvent(String id, String projectId, String title, String eventDate, String eventType, String location) {
        this.id = id;
        this.projectId = projectId;
        this.title = title;
        this.eventDate = eventDate;
        this.eventType = eventType != null ? eventType : "DEADLINE";
        this.location = location;
        this.createdAt = new Date();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getProjectId() { return projectId; }
    public void setProjectId(String projectId) { this.projectId = projectId; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getEventDate() { return eventDate; }
    public void setEventDate(String eventDate) { this.eventDate = eventDate; }

    public String getEventType() { return eventType; }
    public void setEventType(String eventType) { this.eventType = eventType; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public Date getCreatedAt() { return createdAt; }
    public void setCreatedAt(Date createdAt) { this.createdAt = createdAt; }
}
