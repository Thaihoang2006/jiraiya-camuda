package com.example.jiraiya.rest;

import com.example.jiraiya.entity.UserInfo;
import com.example.jiraiya.wrapper.UserInfoWrapper;
import io.swagger.annotations.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Api(tags = {"UserInfoRest"})
@SwaggerDefinition(tags = {@Tag(name = "UserInfoRest", description = "REST APIs for User Info Management module")})
public interface UserInfoRest {

    /**
     * Cập nhật thông tin và trạng thái người dùng (Duyệt hoặc Từ chối),
     * đồng bộ trực tiếp với hệ thống User Management (UM).
     * Trả về Map<String, String> chứa cặp key-value kết quả như {status=success}.
     */
    @PutMapping("/update")
    @ApiOperation(value = "update user info status and sync with UM", tags = {"update"})
    @ApiResponses(value = {
            @ApiResponse(code = 200, message = "Success|OK"),
            @ApiResponse(code = 400, message = "Validation Exception"),
            @ApiResponse(code = 403, message = "Access is denied"),
            @ApiResponse(code = 404, message = "Not Found")
    })
    @PreAuthorize("hasRole('ADMIN')")
    ResponseEntity<Map<String, String>> update(@RequestBody UserInfoWrapper userInfoWrapper);

    @GetMapping("/list")
    @ApiOperation(value = "get all user info records", tags = {"list"})
    @PreAuthorize("hasRole('ADMIN')")
    ResponseEntity<List<UserInfo>> getAll();

    @PostMapping("/create")
    @ApiOperation(value = "create new user info", tags = {"create"})
    @PreAuthorize("hasRole('ADMIN')")
    ResponseEntity<UserInfo> create(@RequestBody UserInfoWrapper userInfoWrapper);

    @GetMapping("/{id}")
    @ApiOperation(value = "get user info by id", tags = {"get"})
    @PreAuthorize("hasRole('ADMIN')")
    ResponseEntity<UserInfo> getById(@PathVariable("id") String id);
}
