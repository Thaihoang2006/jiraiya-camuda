package com.example.jiraiya.wrapper;

/**
 * CDRContentWrapper: Data Transfer Object (DTO) cho Chuẩn Đầu Ra (CĐR)
 */
public class CDRContentWrapper {

    private String id;
    private String cdrName;
    private String content;
    private String evaluationCode;
    private String levelCode;
    private String objectInfoId;

    public CDRContentWrapper() {
    }

    public CDRContentWrapper(String cdrName, String content) {
        this.cdrName = cdrName;
        this.content = content;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getCdrName() {
        return cdrName;
    }

    public void setCdrName(String cdrName) {
        this.cdrName = cdrName;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public String getEvaluationCode() {
        return evaluationCode;
    }

    public void setEvaluationCode(String evaluationCode) {
        this.evaluationCode = evaluationCode;
    }

    public String getLevelCode() {
        return levelCode;
    }

    public void setLevelCode(String levelCode) {
        this.levelCode = levelCode;
    }

    public String getObjectInfoId() {
        return objectInfoId;
    }

    public void setObjectInfoId(String objectInfoId) {
        this.objectInfoId = objectInfoId;
    }

    @Override
    public String toString() {
        return "CDRContentWrapper{" +
                "id='" + id + '\'' +
                ", cdrName='" + cdrName + '\'' +
                ", content='" + content + '\'' +
                ", evaluationCode='" + evaluationCode + '\'' +
                ", levelCode='" + levelCode + '\'' +
                ", objectInfoId='" + objectInfoId + '\'' +
                '}';
    }
}
