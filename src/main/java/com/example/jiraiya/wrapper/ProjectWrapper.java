package com.example.jiraiya.wrapper;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import java.io.Serializable;

@Schema(description = "Dữ liệu tạo hoặc cập nhật Dự án / Nhóm học tập")
public class ProjectWrapper implements Serializable {

    @Schema(description = "Mã định danh dự án (nếu cập nhật)", example = "PRJ-01")
    private String id;

    @NotBlank(message = "Tên dự án không được để trống")
    @Schema(description = "Tên đề tài / đồ án nhóm", example = "Website Thương mại điện tử B2C")
    private String name;

    @Schema(description = "Mã môn học", example = "INT3306")
    private String code;

    @Schema(description = "Tên môn học", example = "Phát triển ứng dụng Web")
    private String courseName;

    @Schema(description = "Mô tả chi tiết đồ án", example = "Xây dựng cổng thương mại điện tử với Spring Boot và React")
    private String description;

    @Schema(description = "Trạng thái dự án: PLANNING, IN_PROGRESS, REVIEW, COMPLETED", example = "IN_PROGRESS")
    private String status;

    @Schema(description = "Tiến độ hoàn thành (0 - 100%)", example = "65")
    private Integer progress;

    @Schema(description = "Tài khoản của nhóm trưởng (Leader)", example = "student")
    private String leaderUsername;

    @Schema(description = "Họ tên nhóm trưởng", example = "Nguyễn Minh Anh")
    private String leaderName;

    @Schema(description = "Email giảng viên phụ trách", example = "lecturer@vju.ac.vn")
    private String lecturerEmail;

    @Schema(description = "Ngày bắt đầu", example = "2026-09-01")
    private String startDate;

    @Schema(description = "Hạn nộp đồ án cuối kỳ", example = "2026-11-20")
    private String dueDate;

    public ProjectWrapper() {}

    public ProjectWrapper(String name, String code, String courseName, String description) {
        this.name = name;
        this.code = code;
        this.courseName = courseName;
        this.description = description;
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
}
