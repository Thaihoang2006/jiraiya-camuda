package com.example.jiraiya.wrapper;

public class UserInfoWrapper {

    private String id;
    private String username;
    private String email;
    private String organisation;
    private String status;
    private String role;

    public UserInfoWrapper() {
    }

    public UserInfoWrapper(String id, String status) {
        this.id = id;
        this.status = status;
    }

    public UserInfoWrapper(String id, String username, String email, String organisation, String status) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.organisation = organisation;
        this.status = status;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getOrganisation() {
        return organisation;
    }

    public void setOrganisation(String organisation) {
        this.organisation = organisation;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    @Override
    public String toString() {
        return "UserInfoWrapper{" +
                "id='" + id + '\'' +
                ", username='" + username + '\'' +
                ", email='" + email + '\'' +
                ", organisation='" + organisation + '\'' +
                ", status='" + status + '\'' +
                ", role='" + role + '\'' +
                '}';
    }
}
