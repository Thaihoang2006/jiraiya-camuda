package com.example.jiraiya.rest;

import com.example.jiraiya.entity.Project;
import com.example.jiraiya.entity.ProjectMember;
import com.example.jiraiya.wrapper.MemberWrapper;
import com.example.jiraiya.wrapper.ProjectWrapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Hợp đồng REST API quản lý Dự án & Thành viên (/api/projects):
 * Định nghĩa các endpoint CRUD dự án, mời thành viên (PENDING/ACTIVE),
 * cấp/thu hồi vai trò Phó dự án (DEPUTY) và phản hồi lời mời tham gia nhóm.
 */
@Tag(name = "2. Projects & Groups (Quản lý Đồ án & Nhóm)", description = "REST APIs quản lý đề tài nhóm, thành viên và phân quyền Leader/Member")
@SecurityRequirement(name = "bearerAuth")
public interface ProjectRest {

    @GetMapping
    @Operation(summary = "Lấy danh sách đồ án nhóm của người dùng hiện tại",
               description = "Sinh viên chỉ thấy đồ án nhóm mình tham gia; Giảng viên và Admin thấy toàn bộ đồ án.")
    @PreAuthorize("isAuthenticated()")
    ResponseEntity<List<Project>> getMyProjects();

    @GetMapping("/{id}")
    @Operation(summary = "Xem thông tin chi tiết một đồ án theo mã ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Tìm thấy đồ án"),
            @ApiResponse(responseCode = "404", description = "Không tìm thấy đồ án")
    })
    ResponseEntity<Project> getProjectById(@Parameter(description = "Mã dự án (ví dụ PRJ-01)") @PathVariable String id);

    @PostMapping
    @Operation(summary = "Tạo đề tài / đồ án nhóm mới",
               description = "Sinh viên tạo đồ án sẽ mặc định nhận vai trò Nhóm trưởng (LEADER). Giảng viên và Admin cũng có quyền tạo.")
    @PreAuthorize("hasRole('STUDENT') or hasRole('LECTURER') or hasRole('ADMIN')")
    ResponseEntity<Project> createProject(@Valid @RequestBody ProjectWrapper wrapper);

    @PutMapping("/{id}")
    @Operation(summary = "Cập nhật thông tin đồ án",
               description = "Chỉ Nhóm trưởng (LEADER) của đồ án, Giảng viên hoặc Quản trị viên mới có quyền cập nhật.")
    @PreAuthorize("@projectSecurity.isLeader(#id, authentication) or hasRole('LECTURER') or hasRole('ADMIN')")
    ResponseEntity<Project> updateProject(@PathVariable String id, @RequestBody ProjectWrapper wrapper);

    @DeleteMapping("/{id}")
    @Operation(summary = "Xóa đồ án",
               description = "Chỉ Nhóm trưởng (LEADER) hoặc Quản trị viên hệ thống có quyền xóa đồ án.")
    @PreAuthorize("@projectSecurity.isLeader(#id, authentication) or hasRole('ADMIN')")
    ResponseEntity<String> deleteProject(@PathVariable String id);

    @GetMapping("/{id}/members")
    @Operation(summary = "Lấy danh sách thành viên và vai trò trong nhóm (Leader/Member)")
    @PreAuthorize("@projectSecurity.isMember(#id, authentication) or hasRole('ADMIN')")
    ResponseEntity<List<ProjectMember>> getProjectMembers(@PathVariable String id);

    @PostMapping("/{id}/members")
    @Operation(summary = "Thêm thành viên mới vào nhóm đồ án",
               description = "Chỉ Chủ dự án (LEADER), Phó dự án (DEPUTY) hoặc Admin mới có quyền thêm thành viên.")
    @PreAuthorize("@projectSecurity.isManager(#id, authentication) or hasRole('ADMIN')")
    ResponseEntity<ProjectMember> addMember(@PathVariable String id, @Valid @RequestBody MemberWrapper wrapper);

    @PutMapping("/{id}/members/{memberId}/role")
    @Operation(summary = "Cập nhật vai trò thành viên (LEADER, DEPUTY, MEMBER)",
               description = "Chỉ Chủ dự án (LEADER) hoặc Quản trị viên mới có quyền cấp/thu hồi vai trò Phó dự án hoặc chuyển quyền Nhóm trưởng.")
    @PreAuthorize("@projectSecurity.isLeader(#id, authentication) or hasRole('ADMIN')")
    ResponseEntity<ProjectMember> updateMemberRole(
            @PathVariable String id,
            @PathVariable String memberId,
            @RequestParam String role);

    @DeleteMapping("/{id}/members/{memberId}")
    @Operation(summary = "Xóa thành viên khỏi nhóm đồ án",
               description = "Chủ dự án (LEADER), Phó dự án (DEPUTY) hoặc Quản trị viên có quyền xóa thành viên thường.")
    @PreAuthorize("@projectSecurity.isManager(#id, authentication) or hasRole('ADMIN')")
    ResponseEntity<String> removeMember(@PathVariable String id, @PathVariable String memberId);

    @GetMapping("/invitations")
    @Operation(summary = "Lấy danh sách lời mời tham gia dự án đang chờ xác nhận của người dùng hiện tại")
    ResponseEntity<List<Map<String, Object>>> getPendingInvitations(Authentication authentication);

    @PostMapping("/{id}/members/{memberId}/respond")
    @Operation(summary = "Thành viên đồng ý hoặc từ chối lời mời tham gia dự án")
    ResponseEntity<Map<String, Object>> respondToInvitation(
            @PathVariable String id,
            @PathVariable String memberId,
            @RequestParam boolean accept,
            Authentication authentication);
}
