package com.example.jiraiya.wrapper;

import io.swagger.annotations.ApiModel;
import io.swagger.annotations.ApiModelProperty;

/**
 * Data Transfer Object (DTO) cho Người dùng.
 */
@ApiModel(description = "DTO truyền nhận dữ liệu Người dùng")
public class UserWrapper {

    @ApiModelProperty(value = "ID Người dùng", example = "1")
    private Long id;

    @ApiModelProperty(value = "Họ tên người dùng", example = "Nguyễn Văn Admin", required = true)
    private String name;

    @ApiModelProperty(value = "Email người dùng", example = "admin@example.com", required = true)
    private String email;

    public UserWrapper() {
    }

    public UserWrapper(Long id, String name, String email) {
        this.id = id;
        this.name = name;
        this.email = email;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }
}
