package com.example.jiraiya.entity;

import jakarta.persistence.*;
import java.io.Serializable;
import java.util.Date;

/**
 * Entity Sprint: Đại diện cho Sprint trong chu kỳ phát triển Scrum (Agile).
 */
@Entity
@Table(name = "SPRINTS")
public class Sprint implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @Column(name = "ID", nullable = false, length = 64)
    private String id;

    @Column(name = "PROJECT_ID", nullable = false, length = 64)
    private String projectId;

    @Column(name = "NAME", nullable = false)
    private String name;

    @Column(name = "GOAL", columnDefinition = "TEXT")
    private String goal;

    @Column(name = "START_DATE", length = 30)
    private String startDate;

    @Column(name = "END_DATE", length = 30)
    private String endDate;

    @Column(name = "STATUS", length = 30)
    private String status = "FUTURE"; // FUTURE, ACTIVE, COMPLETED

    @Column(name = "SEQUENCE")
    private Integer sequence = 1;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "CREATED_AT")
    private Date createdAt = new Date();

    public Sprint() {}

    public Sprint(String id, String projectId, String name, String goal, String startDate, String endDate, String status, Integer sequence) {
        this.id = id;
        this.projectId = projectId;
        this.name = name;
        this.goal = goal;
        this.startDate = startDate;
        this.endDate = endDate;
        this.status = status != null ? status : "FUTURE";
        this.sequence = sequence != null ? sequence : 1;
        this.createdAt = new Date();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getProjectId() { return projectId; }
    public void setProjectId(String projectId) { this.projectId = projectId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getGoal() { return goal; }
    public void setGoal(String goal) { this.goal = goal; }

    public String getStartDate() { return startDate; }
    public void setStartDate(String startDate) { this.startDate = startDate; }

    public String getEndDate() { return endDate; }
    public void setEndDate(String endDate) { this.endDate = endDate; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Integer getSequence() { return sequence; }
    public void setSequence(Integer sequence) { this.sequence = sequence; }

    public Date getCreatedAt() { return createdAt; }
    public void setCreatedAt(Date createdAt) { this.createdAt = createdAt; }
}
