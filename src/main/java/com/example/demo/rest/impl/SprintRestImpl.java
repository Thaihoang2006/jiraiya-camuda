package com.example.demo.rest.impl;

import com.example.demo.entity.Sprint;
import com.example.demo.rest.SprintRest;
import com.example.demo.service.TeamFlowService;
import com.example.demo.wrapper.SprintWrapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sprints")
@CrossOrigin(origins = "*", maxAge = 3600)
public class SprintRestImpl implements SprintRest {

    @Autowired
    private TeamFlowService teamFlowService;

    @Override
    public ResponseEntity<List<Sprint>> getSprints(String projectId) {
        return ResponseEntity.ok(teamFlowService.getSprints(projectId));
    }

    @Override
    public ResponseEntity<Sprint> getSprintById(String id) {
        Sprint sprint = teamFlowService.getSprintById(id);
        if (sprint == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(sprint);
    }

    @Override
    public ResponseEntity<Sprint> createSprint(SprintWrapper wrapper) {
        Sprint created = teamFlowService.createSprint(wrapper);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @Override
    public ResponseEntity<Sprint> updateSprint(String id, SprintWrapper wrapper) {
        return ResponseEntity.ok(teamFlowService.updateSprint(id, wrapper));
    }

    @Override
    public ResponseEntity<Void> deleteSprint(String id) {
        boolean deleted = teamFlowService.deleteSprint(id);
        if (!deleted) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.noContent().build();
    }
}
