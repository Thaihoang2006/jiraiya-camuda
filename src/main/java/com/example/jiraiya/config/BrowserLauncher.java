package com.example.jiraiya.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

/**
 * Hiển thị đường dẫn ứng dụng sau khi khởi động thành công vào Console,
 * không tự động bật trình duyệt (tránh làm phiền khi demo/test).
 */
@Component
public class BrowserLauncher {

    @Value("${server.port:8081}")
    private int serverPort;

    @EventListener(ApplicationReadyEvent.class)
    public void printStartupBanner() {
        String url = "http://localhost:" + serverPort;
        System.out.println("\n=======================================================");
        System.out.println("🚀 Ứng dụng TeamFlow đã khởi động THÀNH CÔNG!");
        System.out.println("🌐 Link TeamFlow (nhấp Ctrl + Click để mở): " + url);
        System.out.println("=======================================================\n");
    }
}
