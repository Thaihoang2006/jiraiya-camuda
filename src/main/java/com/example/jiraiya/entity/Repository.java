package com.example.jiraiya.entity;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.persistence.*;
import java.io.Serializable;
import java.util.Date;

/**
 * Entity Repository: Kho mã nguồn Git gắn với Đồ án / Dự án phần mềm.
 * Hỗ trợ trừu tượng hóa cho GitHub, GitLab, Bitbucket hoặc Self-hosted Git.
 */
@Entity
@Table(name = "REPOSITORIES")
public class Repository implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @Column(name = "ID", nullable = false, length = 64)
    private String id;

    @Column(name = "PROJECT_ID", nullable = false, length = 64)
    private String projectId;

    @Column(name = "NAME", nullable = false)
    private String name;

    @Column(name = "DESCRIPTION", columnDefinition = "TEXT")
    private String description;

    @Column(name = "VISIBILITY", length = 30)
    private String visibility = "PRIVATE"; // PUBLIC, PRIVATE, INTERNAL

    @Column(name = "MAIN_LANGUAGE", length = 50)
    private String mainLanguage = "Java";

    @Column(name = "DEFAULT_BRANCH", length = 50)
    private String defaultBranch = "main";

    @Column(name = "CLONE_URL")
    @JsonAlias("url")
    private String cloneUrl;

    @Column(name = "PROVIDER_TYPE", length = 30)
    @JsonAlias("provider")
    private String providerType = "GIT"; // GITHUB, GITLAB, BITBUCKET, SELF_HOSTED

    @Column(name = "STARS_COUNT")
    private Integer starsCount = 0;

    @Column(name = "FORKS_COUNT")
    private Integer forksCount = 0;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "CREATED_AT")
    private Date createdAt = new Date();

    public Repository() {}

    public Repository(String id, String projectId, String name, String description,
                      String visibility, String mainLanguage, String defaultBranch,
                      String cloneUrl, String providerType) {
        this.id = id;
        this.projectId = projectId;
        this.name = name;
        this.description = description;
        this.visibility = visibility != null ? visibility : "PRIVATE";
        this.mainLanguage = mainLanguage != null ? mainLanguage : "Java";
        this.defaultBranch = defaultBranch != null ? defaultBranch : "main";
        this.cloneUrl = cloneUrl;
        this.providerType = providerType != null ? providerType : "GIT";
        this.starsCount = 0;
        this.forksCount = 0;
        this.createdAt = new Date();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getProjectId() { return projectId; }
    public void setProjectId(String projectId) { this.projectId = projectId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getVisibility() { return visibility; }
    public void setVisibility(String visibility) { this.visibility = visibility; }

    public String getMainLanguage() { return mainLanguage; }
    public void setMainLanguage(String mainLanguage) { this.mainLanguage = mainLanguage; }

    public String getDefaultBranch() { return defaultBranch; }
    public void setDefaultBranch(String defaultBranch) { this.defaultBranch = defaultBranch; }

    public String getCloneUrl() { return cloneUrl; }
    public void setCloneUrl(String cloneUrl) { this.cloneUrl = cloneUrl; }

    public String getUrl() { return cloneUrl; }
    public void setUrl(String url) { this.cloneUrl = url; }

    public String getProviderType() { return providerType; }
    public void setProviderType(String providerType) { this.providerType = providerType; }

    public Integer getStarsCount() { return starsCount; }
    public void setStarsCount(Integer starsCount) { this.starsCount = starsCount; }

    public Integer getForksCount() { return forksCount; }
    public void setForksCount(Integer forksCount) { this.forksCount = forksCount; }

    public Date getCreatedAt() { return createdAt; }
    public void setCreatedAt(Date createdAt) { this.createdAt = createdAt; }
}
