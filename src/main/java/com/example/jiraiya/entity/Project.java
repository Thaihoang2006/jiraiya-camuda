package com.example.jiraiya.entity;

import jakarta.persistence.*;
import java.io.Serializable;
import java.util.Date;

/**
 * Entity Project: Đại diện cho Đồ án / Dự án nhóm của môn học.
 */
@Entity
@Table(name = "PROJECTS")
public class Project implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @Column(name = "ID", nullable = false, length = 64)
    private String id;

    @Column(name = "NAME", nullable = false)
    private String name;

    @Column(name = "CODE", length = 50)
    private String code; // Ví dụ: INT3306

    @Column(name = "COURSE_NAME")
    private String courseName;

    @Column(name = "DESCRIPTION", columnDefinition = "TEXT")
    private String description;

    @Column(name = "STATUS", length = 50)
    private String status; // "PLANNING", "IN_PROGRESS", "REVIEW", "COMPLETED"

    @Column(name = "PROGRESS")
    private Integer progress = 0; // 0 - 100%

    @Column(name = "LEADER_USERNAME")
    private String leaderUsername;

    @Column(name = "LEADER_NAME")
    private String leaderName;

    @Column(name = "LECTURER_EMAIL")
    private String lecturerEmail;

    @Column(name = "START_DATE", length = 30)
    private String startDate;

    @Column(name = "DUE_DATE", length = 30)
    private String dueDate;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "CREATED_AT")
    private Date createdAt = new Date();

    public Project() {}

    public Project(String id, String name, String code, String courseName, String description,
                   String status, Integer progress, String leaderUsername, String leaderName,
                   String lecturerEmail, String startDate, String dueDate) {
        this.id = id;
        this.name = name;
        this.code = code;
        this.courseName = courseName;
        this.description = description;
        this.status = status;
        this.progress = progress != null ? progress : 0;
        this.leaderUsername = leaderUsername;
        this.leaderName = leaderName;
        this.lecturerEmail = lecturerEmail;
        this.startDate = startDate;
        this.dueDate = dueDate;
        this.createdAt = new Date();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getCourseName() { return courseName; }
    public void setCourseName(String courseName) { this.courseName = courseName; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Integer getProgress() { return progress; }
    public void setProgress(Integer progress) { this.progress = progress; }

    public String getLeaderUsername() { return leaderUsername; }
    public void setLeaderUsername(String leaderUsername) { this.leaderUsername = leaderUsername; }

    public String getLeaderName() { return leaderName; }
    public void setLeaderName(String leaderName) { this.leaderName = leaderName; }

    public String getLecturerEmail() { return lecturerEmail; }
    public void setLecturerEmail(String lecturerEmail) { this.lecturerEmail = lecturerEmail; }

    public String getStartDate() { return startDate; }
    public void setStartDate(String startDate) { this.startDate = startDate; }

    public String getDueDate() { return dueDate; }
    public void setDueDate(String dueDate) { this.dueDate = dueDate; }

    public Date getCreatedAt() { return createdAt; }
    public void setCreatedAt(Date createdAt) { this.createdAt = createdAt; }
}
