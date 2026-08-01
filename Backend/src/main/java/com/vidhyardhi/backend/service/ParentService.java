package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.entity.Parent;
import com.vidhyardhi.backend.entity.Student;
import com.vidhyardhi.backend.exceptions.AssessmentException;
import com.vidhyardhi.backend.repository.ParentRepository;
import com.vidhyardhi.backend.repository.StudentRepository;
import com.vidhyardhi.backend.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ParentService {

    @Autowired
    private ParentRepository parentRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private TimetableService timetableService;

    @Autowired
    private JwtUtil jwtUtil;

    public ApiResponse getStudentTimetable(String authHeader, Long studentId) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new AssessmentException(401, "Access Denied: Missing or invalid Authorization header");
        }
        String token = authHeader.substring(7).trim();
        String role = jwtUtil.extractRole(token);
        if (!"Parent".equalsIgnoreCase(role)) {
            throw new AssessmentException(403, "Access Denied: Role in token is not Parent");
        }
        String identifier = jwtUtil.extractUsername(token);
        if (identifier == null) {
            throw new AssessmentException(401, "Access Denied: Invalid token");
        }

        List<Parent> parents = parentRepository.findByEmailOrPhoneNumber(identifier, identifier);
        if (parents.isEmpty()) {
            throw new AssessmentException(403, "Access Denied: Parent not registered");
        }

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new AssessmentException(404, "Student not found"));

        boolean isParentOfStudent = parents.stream()
                .anyMatch(p -> p.getStudent() != null && p.getStudent().getId().equals(studentId));

        if (!isParentOfStudent) {
            throw new AssessmentException(403, "Access Denied: You do not have permission to view this student's timetable");
        }

        if (student.getSchoolClass() == null) {
            throw new AssessmentException(404, "Student is not assigned to any class");
        }
        Long classId = student.getSchoolClass().getId();
        Long sectionId = student.getClassSection() != null ? student.getClassSection().getId() : null;

        return timetableService.getGrid(classId, sectionId);
    }
}
