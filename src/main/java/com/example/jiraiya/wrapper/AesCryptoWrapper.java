package com.example.jiraiya.wrapper;

import io.swagger.annotations.ApiModel;
import io.swagger.annotations.ApiModelProperty;

/**
 * Data Transfer Object (DTO) cho các thao tác mã hóa/giải mã AES.
 */
@ApiModel(description = "Đối tượng chứa dữ liệu đầu vào và kết quả cho mã hóa / giải mã AES")
public class AesCryptoWrapper {

    @ApiModelProperty(value = "Văn bản gốc (khi mã hóa) hoặc chuỗi Base64 (khi giải mã)", example = "Xin chao HUST 2026", required = true)
    private String data;

    @ApiModelProperty(value = "Khóa bí mật (tùy chọn, để trống sẽ dùng khóa mặc định hệ thống)", example = "MySecretKey123")
    private String secretKey;

    @ApiModelProperty(value = "Kết quả sau khi mã hóa (Base64) hoặc giải mã (Plain text)", accessMode = ApiModelProperty.AccessMode.READ_ONLY)
    private String result;

    public AesCryptoWrapper() {
    }

    public AesCryptoWrapper(String data) {
        this.data = data;
    }

    public AesCryptoWrapper(String data, String secretKey) {
        this.data = data;
        this.secretKey = secretKey;
    }

    public AesCryptoWrapper(String data, String secretKey, String result) {
        this.data = data;
        this.secretKey = secretKey;
        this.result = result;
    }

    public String getData() {
        return data;
    }

    public void setData(String data) {
        this.data = data;
    }

    public String getSecretKey() {
        return secretKey;
    }

    public void setSecretKey(String secretKey) {
        this.secretKey = secretKey;
    }

    public String getResult() {
        return result;
    }

    public void setResult(String result) {
        this.result = result;
    }
}
