package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.MarksRequest;
import com.vidhyardhi.backend.dto.MarksResponseDto;
import com.vidhyardhi.backend.entity.*;
import com.vidhyardhi.backend.exceptions.AssessmentException;
import com.vidhyardhi.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class MarksService {

    @Autowired
    private MapAssessmentMarksRepository mapAssessmentMarksRepository;

    @Autowired
    private AssessmentRepository assessmentRepository;

    @Autowired
    private SchoolClassRepository schoolClassRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    @Autowired
    private LogMapAssessmentMarksRepository logMapAssessmentMarksRepository;

    @Autowired
    private UserRepository userRepository;

    private User getLoggedInUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getName())) {
            throw new AssessmentException(401, "User is not authenticated");
        }
        String identifier = auth.getName();
        return userRepository.findByEmailOrPhoneNumber(identifier, identifier)
                .orElseThrow(() -> new AssessmentException(404, "Authenticated user not found in the database"));
    }

    private MarksResponseDto mapToResponseDto(MapAssessmentMarks marks) {
        String studentName = "";
        String rollNo = "";
        if (marks.getStudent() != null) {
            rollNo = marks.getStudent().getRollNo();
            if (marks.getStudent().getUser() != null) {
                User user = marks.getStudent().getUser();
                studentName = (user.getFirstName() != null ? user.getFirstName() : "") + " " + (user.getLastName() != null ? user.getLastName() : "");
                studentName = studentName.trim();
            }
        }

        return new MarksResponseDto(
                marks.getId(),
                marks.getAssessment() != null ? marks.getAssessment().getId() : null,
                marks.getAssessment() != null ? marks.getAssessment().getAssessmentName() : null,
                marks.getStudent() != null ? marks.getStudent().getId() : null,
                rollNo,
                studentName,
                marks.getSchoolClass() != null ? marks.getSchoolClass().getId() : null,
                marks.getSchoolClass() != null ? marks.getSchoolClass().getName() : null,
                marks.getSubject() != null ? marks.getSubject().getId() : null,
                marks.getSubject() != null ? marks.getSubject().getSubjectName() : null,
                marks.getObtainedMarks()
        );
    }


    @Transactional
    public ApiResponse createMark(MarksRequest request) {
        User loggedInUser = getLoggedInUser();

        Assessment assessment = assessmentRepository.findById(request.getAssessmentId())
                .orElseThrow(() -> new AssessmentException(404, "Assessment not found"));

        if (Boolean.TRUE.equals(assessment.getIsDeleted())) {
            throw new AssessmentException(400, "Assessment has been deleted");
        }

        Student student = studentRepository.findById(request.getStudentId())
                .orElseThrow(() -> new AssessmentException(404, "Student not found"));

        SchoolClass schoolClass = schoolClassRepository.findById(request.getClassId())
                .orElseThrow(() -> new AssessmentException(404, "School class not found"));

        Subject subject = subjectRepository.findById(request.getSubjectId())
                .orElseThrow(() -> new AssessmentException(404, "Subject not found"));

        // Validate student belongs to class
        if (student.getSchoolClass() == null || !student.getSchoolClass().getId().equals(schoolClass.getId())) {
            throw new AssessmentException(400, "Student does not belong to class: " + schoolClass.getId());
        }

        // Validate obtained marks
        if (request.getObtainedMarks() != null) {
            if (request.getObtainedMarks() < 0 || request.getObtainedMarks() > assessment.getMaxMarks()) {
                throw new AssessmentException(400, "Obtained marks must be between 0 and " + assessment.getMaxMarks());
            }
        }

        // Check if mark already exists
        Optional<MapAssessmentMarks> existing = mapAssessmentMarksRepository
                .findByAssessmentIdAndSchoolClassIdAndStudentIdAndSubjectId(
                        assessment.getId(),
                        schoolClass.getId(),
                        student.getId(),
                        subject.getId()
                );

        if (existing.isPresent()) {
            throw new AssessmentException(400, "Marks entry already exists for this assessment, class, student, and subject. Use update API instead.");
        }

        MapAssessmentMarks marks = new MapAssessmentMarks(
                assessment,
                schoolClass,
                student,
                subject,
                request.getObtainedMarks()
        );
        marks = mapAssessmentMarksRepository.save(marks);

        // Audit Log
        LogMapAssessmentMarks log = new LogMapAssessmentMarks(
                marks,
                loggedInUser,
                LocalDateTime.now()
        );
        logMapAssessmentMarksRepository.save(log);

        return new ApiResponse(200, "Marks created successfully");
    }

    public ApiResponse getMarkById(Long id) {
        MapAssessmentMarks marks = mapAssessmentMarksRepository.findById(id)
                .orElseThrow(() -> new AssessmentException(404, "Marks record not found"));
        return new ApiResponse(200, mapToResponseDto(marks));
    }

    public ApiResponse getAllMarks() {
        List<MapAssessmentMarks> list = mapAssessmentMarksRepository.findAll();
        List<MarksResponseDto> dtos = list.stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
        return new ApiResponse(200, dtos);
    }

    public ApiResponse getMarksByFilter(Long studentId, Long assessmentId, Long classId, Long subjectId) {
        List<MapAssessmentMarks> list = mapAssessmentMarksRepository.findByFilters(studentId, assessmentId, classId, subjectId);
        List<MarksResponseDto> dtos = list.stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
        return new ApiResponse(200, dtos);
    }

    @Transactional
    public ApiResponse updateMark(Long id, MarksRequest request) {
        User loggedInUser = getLoggedInUser();

        MapAssessmentMarks marks = mapAssessmentMarksRepository.findById(id)
                .orElseThrow(() -> new AssessmentException(404, "Marks record not found"));

        if (request.getObtainedMarks() != null) {
            Assessment assessment = marks.getAssessment();
            if (assessment != null && (request.getObtainedMarks() < 0 || request.getObtainedMarks() > assessment.getMaxMarks())) {
                throw new AssessmentException(400, "Obtained marks must be between 0 and " + assessment.getMaxMarks());
            }
            marks.setObtainedMarks(request.getObtainedMarks());
        }

        // If other associations are updated
        if (request.getAssessmentId() != null) {
            Assessment assessment = assessmentRepository.findById(request.getAssessmentId())
                    .orElseThrow(() -> new AssessmentException(404, "Assessment not found"));
            marks.setAssessment(assessment);
        }
        if (request.getStudentId() != null) {
            Student student = studentRepository.findById(request.getStudentId())
                    .orElseThrow(() -> new AssessmentException(404, "Student not found"));
            marks.setStudent(student);
        }
        if (request.getClassId() != null) {
            SchoolClass schoolClass = schoolClassRepository.findById(request.getClassId())
                    .orElseThrow(() -> new AssessmentException(404, "School class not found"));
            marks.setSchoolClass(schoolClass);
        }
        if (request.getSubjectId() != null) {
            Subject subject = subjectRepository.findById(request.getSubjectId())
                    .orElseThrow(() -> new AssessmentException(404, "Subject not found"));
            marks.setSubject(subject);
        }

        // Re-validate student class association if changed
        if (marks.getStudent() != null && marks.getSchoolClass() != null) {
            Student student = marks.getStudent();
            SchoolClass schoolClass = marks.getSchoolClass();
            if (student.getSchoolClass() == null || !student.getSchoolClass().getId().equals(schoolClass.getId())) {
                throw new AssessmentException(400, "Student does not belong to class: " + schoolClass.getId());
            }
        }

        marks = mapAssessmentMarksRepository.save(marks);

        // Audit Log
        LogMapAssessmentMarks log = new LogMapAssessmentMarks(
                marks,
                loggedInUser,
                LocalDateTime.now()
        );
        logMapAssessmentMarksRepository.save(log);

        return new ApiResponse(200, "Marks updated successfully");
    }

    @Transactional
    public ApiResponse deleteMark(Long id) {
        MapAssessmentMarks marks = mapAssessmentMarksRepository.findById(id)
                .orElseThrow(() -> new AssessmentException(404, "Marks record not found"));
        mapAssessmentMarksRepository.delete(marks);
        return new ApiResponse(200, "Marks record deleted successfully");
    }
}
