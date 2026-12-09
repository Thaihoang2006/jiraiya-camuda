package com.example.jiraiya.rest;

import org.springframework.web.bind.annotation.GetMapping;

public interface HomeRest {

    @GetMapping(value = "/", produces = "text/html;charset=UTF-8")
    String home();

    @GetMapping(value = "/rbac-demo", produces = "text/html;charset=UTF-8")
    String rbacDemoPage();
}
