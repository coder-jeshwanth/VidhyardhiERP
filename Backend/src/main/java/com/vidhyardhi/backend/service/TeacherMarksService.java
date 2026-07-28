package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.TeacherAssignMarksRequest;
import com.vidhyardhi.backend.entity.*;
import com.vidhyardhi.backend.exceptions.AssessmentException;
import com.vidhyardhi.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class TeacherMarksService {

    @Autowired
    private AssessmentRepository assessmentRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private ClassSectionSubjectRepository classSectionSubjectRepository;

    @Autowired
    private MapAssessmentMarksRepository mapAssessmentMarksRepository;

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

    @Transactional
    public ApiResponse assignMarks(TeacherAssignMarksRequest request) {
        User loggedInUser = getLoggedInUser();
        if (loggedInUser.getRole() != com.vidhyardhi.backend.enums.Role.Teacher && loggedInUser.getRole() != com.vidhyardhi.backend.enums.Role.Admin) {
            throw new AssessmentException(403, "Only teachers or admins are authorized to assign marks.");
        }

        Assessment assessment = assessmentRepository.findById(request.getAssessmentId())
                .orElseThrow(() -> new AssessmentException(404, "Assessment not found"));

        if (Boolean.TRUE.equals(assessment.getIsDeleted())) {
            throw new AssessmentException(404, "Assessment has been deleted");
        }

        Student student = studentRepository.findById(request.getStudentId())
                .orElseThrow(() -> new AssessmentException(404, "Student not found"));

        ClassSectionSubject css = classSectionSubjectRepository.findById(request.getClassSectionSubjectId())
                .orElseThrow(() -> new AssessmentException(404, "ClassSectionSubject not found"));

        SchoolClass schoolClass = css.getSchoolClass();
        Subject subject = css.getSubject();

        if (schoolClass == null) {
            throw new AssessmentException(400, "ClassSectionSubject does not have an associated class");
        }

        if (subject == null) {
            throw new AssessmentException(400, "ClassSectionSubject does not have an associated subject");
        }

        // Validate student belongs to class
        if (student.getSchoolClass() == null || !student.getSchoolClass().getId().equals(schoolClass.getId())) {
            throw new AssessmentException(400, "Student does not belong to the class: " + schoolClass.getId());
        }

        // Validate obtained marks
        if (request.getObtainedMarks() != null) {
            if (request.getObtainedMarks() < 0 || request.getObtainedMarks() > assessment.getMaxMarks()) {
                throw new AssessmentException(400, "Obtained marks must be between 0 and " + assessment.getMaxMarks());
            }
        }

        // Find existing marks or create
        Optional<MapAssessmentMarks> existing = mapAssessmentMarksRepository
                .findByAssessmentIdAndSchoolClassIdAndStudentIdAndClassSectionSubjectId(
                        assessment.getId(),
                        schoolClass.getId(),
                        student.getId(),
                        css.getId()
                );

        MapAssessmentMarks marks;
        if (existing.isPresent()) {
            marks = existing.get();
            marks.setObtainedMarks(request.getObtainedMarks());
        } else {
            marks = new MapAssessmentMarks(
                    assessment,
                    schoolClass,
                    student,
                    css,
                    request.getObtainedMarks()
            );
        }
        marks = mapAssessmentMarksRepository.save(marks);

        // Audit Log
        LogMapAssessmentMarks log = new LogMapAssessmentMarks(
                marks,
                loggedInUser,
                LocalDateTime.now()
        );
        logMapAssessmentMarksRepository.save(log);

        return new ApiResponse(200, "marks assigned successfully");
    }
}
