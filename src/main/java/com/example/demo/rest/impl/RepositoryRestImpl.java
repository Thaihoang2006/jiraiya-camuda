package com.example.demo.rest.impl;

import com.example.demo.entity.Repository;
import com.example.demo.rest.RepositoryRest;
import com.example.demo.service.TeamFlowService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/repositories")
@CrossOrigin(origins = "*", maxAge = 3600)
public class RepositoryRestImpl implements RepositoryRest {

    @Autowired
    private TeamFlowService teamFlowService;

    @Override
    public ResponseEntity<List<Repository>> getRepositories(String projectId) {
        return ResponseEntity.ok(teamFlowService.getRepositories(projectId));
    }

    @Override
    public ResponseEntity<Repository> getRepositoryById(String id) {
        Repository repo = teamFlowService.getRepositoryById(id);
        if (repo == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(repo);
    }

    @Override
    public ResponseEntity<Repository> createRepository(Repository repo) {
        Repository created = teamFlowService.createRepository(repo);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}
