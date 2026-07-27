package com.vidhyardhi.backend.controller;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.TimePeriodRequest;
import com.vidhyardhi.backend.dto.TimetableSlotRequest;
import com.vidhyardhi.backend.service.TimetableService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/timetable")
public class TimetableController {

    @Autowired
    private TimetableService timetableService;

    @PostMapping("/period/new")
    public ResponseEntity<ApiResponse> createTimePeriod(@RequestBody TimePeriodRequest request) {
        ApiResponse response = timetableService.createTimePeriod(request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PutMapping("/period/id/{id}")
    public ResponseEntity<ApiResponse> updateTimePeriod(@PathVariable Long id, @RequestBody TimePeriodRequest request) {
        ApiResponse response = timetableService.updateTimePeriod(id, request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @DeleteMapping("/period/id/{id}")
    public ResponseEntity<ApiResponse> deleteTimePeriod(@PathVariable Long id) {
        ApiResponse response = timetableService.deleteTimePeriod(id);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @PostMapping("/slot/assign")
    public ResponseEntity<ApiResponse> assignSlot(@RequestBody TimetableSlotRequest request) {
        ApiResponse response = timetableService.assignSlot(request);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @DeleteMapping("/slot/id/{id}")
    public ResponseEntity<ApiResponse> deleteSlot(@PathVariable Long id) {
        ApiResponse response = timetableService.deleteSlot(id);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }

    @GetMapping("/grid")
    public ResponseEntity<ApiResponse> getGrid(
            @RequestParam("classId") Long classId,
            @RequestParam(value = "sectionId", required = false) Long sectionId) {
        ApiResponse response = timetableService.getGrid(classId, sectionId);
        return ResponseEntity.status(response.getStatusCode()).body(response);
    }
}
