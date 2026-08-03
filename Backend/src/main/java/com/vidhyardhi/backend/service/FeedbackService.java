package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.FeedbackAcknowledgementRequest;
import com.vidhyardhi.backend.dto.FeedbackRequest;
import com.vidhyardhi.backend.dto.FeedbackResponseDto;
import com.vidhyardhi.backend.entity.ClassSectionSubject;
import com.vidhyardhi.backend.entity.Feedback;
import com.vidhyardhi.backend.entity.Parent;
import com.vidhyardhi.backend.entity.Student;
import com.vidhyardhi.backend.entity.Teacher;
import com.vidhyardhi.backend.exceptions.AssessmentException;
import com.vidhyardhi.backend.exceptions.StudentParentMismatchException;
import com.vidhyardhi.backend.repository.ClassSectionSubjectRepository;
import com.vidhyardhi.backend.repository.FeedbackRepository;
import com.vidhyardhi.backend.repository.ParentRepository;
import com.vidhyardhi.backend.repository.StudentRepository;
import com.vidhyardhi.backend.repository.TeacherRepository;
import com.vidhyardhi.backend.util.JwtUtil;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@Service
public class FeedbackService {

    @Autowired
    private FeedbackRepository feedbackRepository;

    @Autowired
    private ParentRepository parentRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private TeacherRepository teacherRepository;

    @Autowired
    private ClassSectionSubjectRepository classSectionSubjectRepository;

    @Autowired
    private JwtUtil jwtUtil;

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("MMM dd, yyyy hh:mm a");

    private List<Parent> verifyParentAndGetParents(String authHeader) {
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
        return parents;
    }

    private Student verifyAndGetStudent(List<Parent> parents, Long studentId) {
        if (studentId != null) {
            Student student = studentRepository.findById(studentId)
                    .orElseThrow(() -> new StudentParentMismatchException(404, "Student not found"));

            boolean belongsToParent = parents.stream().anyMatch(p -> {
                if (p.getStudent() == null) return false;
                if (p.getStudent().getId().equals(studentId)) return true;
                if (p.getStudent().getUser() != null && student.getUser() != null &&
                    p.getStudent().getUser().getId().equals(student.getUser().getId())) {
                    return true;
                }
                return false;
            });

            if (!belongsToParent) {
                throw new StudentParentMismatchException(403, "Access Denied: Student ID " + studentId + " does not belong to this parent");
            }
            return student;
        } else {
            Parent activeParent = parents.stream()
                    .filter(p -> p.getStudent() != null)
                    .findFirst()
                    .orElseThrow(() -> new StudentParentMismatchException(400, "No student associated with this parent account"));
            return activeParent.getStudent();
        }
    }

    private Parent findMatchingParentRecord(List<Parent> parents, Student student) {
        if (student != null) {
            for (Parent p : parents) {
                if (p.getStudent() != null && p.getStudent().getId().equals(student.getId())) {
                    return p;
                }
            }
        }
        return parents.get(0);
    }

    private void validateWordCount(String text, int maxWords, String fieldName) {
        if (text == null || text.trim().isEmpty()) return;
        String[] words = text.trim().split("\\s+");
        if (words.length > maxWords) {
            throw new AssessmentException(400, fieldName + " cannot exceed " + maxWords + " words");
        }
    }

    @Transactional
    public ApiResponse createFeedback(String authHeader, FeedbackRequest request) {
        List<Parent> parents = verifyParentAndGetParents(authHeader);

        validateWordCount(request.getSubject(), 100, "Feedback subject");
        validateWordCount(request.getMessage(), 250, "Feedback message");

        // Verify student existence and parent-student relationship strictly
        Student student = verifyAndGetStudent(parents, request.getStudentId());
        Parent activeParent = findMatchingParentRecord(parents, student);

        Teacher teacher = null;
        if (request.getTeacherId() != null) {
            teacher = teacherRepository.findById(request.getTeacherId()).orElse(null);
        }

        Feedback feedback = new Feedback();
        feedback.setParent(activeParent);
        feedback.setStudent(student);
        feedback.setTeacher(teacher);
        feedback.setCategory(request.getCategory());
        feedback.setSubject(request.getSubject());
        feedback.setMessage(request.getMessage());
        feedback.setRating(request.getRating() != null ? request.getRating() : 5);
        feedback.setTargetRecipient(request.getTargetRecipient());
        feedback.setStatus("Submitted");

        int randomNum = 100 + new Random().nextInt(900);
        feedback.setFeedbackNo("FBD-2026-" + randomNum);

        Feedback saved = feedbackRepository.save(feedback);
        return new ApiResponse(201, "Feedback submitted successfully", mapToDto(saved));
    }

    public ApiResponse getParentFeedback(String authHeader, Long studentId) {
        List<Parent> parents = verifyParentAndGetParents(authHeader);

        List<Feedback> feedbackList;
        if (studentId != null) {
            Student student = verifyAndGetStudent(parents, studentId);
            feedbackList = feedbackRepository.findByStudentIdAndIsDeletedFalseOrderByCreatedAtDesc(student.getId());
        } else {
            Long parentId = parents.get(0).getId();
            feedbackList = feedbackRepository.findByParentIdAndIsDeletedFalseOrderByCreatedAtDesc(parentId);
        }

        List<FeedbackResponseDto> dtoList = feedbackList.stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());

        return new ApiResponse(200, "Feedback list retrieved successfully", dtoList);
    }

    public ApiResponse getAllFeedbackForAdmin() {
        List<Feedback> feedbackList = feedbackRepository.findByIsDeletedFalseOrderByCreatedAtDesc();
        List<FeedbackResponseDto> dtoList = feedbackList.stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());

        return new ApiResponse(200, "All feedback retrieved successfully", dtoList);
    }

    @Transactional
    public ApiResponse acknowledgeFeedback(Long feedbackId, FeedbackAcknowledgementRequest request) {
        Feedback feedback = feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new AssessmentException(404, "Feedback not found for ID: " + feedbackId));

        if (request.getAdminAcknowledgement() != null) {
            validateWordCount(request.getAdminAcknowledgement(), 250, "Acknowledgement message");
            feedback.setAdminAcknowledgement(request.getAdminAcknowledgement());
        }

        if (request.getStatus() != null && !request.getStatus().trim().isEmpty()) {
            feedback.setStatus(request.getStatus().trim());
        } else {
            feedback.setStatus("Acknowledged");
        }

        Feedback updated = feedbackRepository.save(feedback);
        return new ApiResponse(200, "Feedback acknowledgement updated successfully", mapToDto(updated));
    }

    public FeedbackResponseDto mapToDto(Feedback feedback) {
        FeedbackResponseDto dto = new FeedbackResponseDto();
        dto.setId(String.valueOf(feedback.getId()));
        dto.setFeedbackNo(feedback.getFeedbackNo());
        dto.setCategory(feedback.getCategory());
        dto.setSubject(feedback.getSubject());
        dto.setMessage(feedback.getMessage());
        dto.setRating(feedback.getRating());
        dto.setTargetRecipient(feedback.getTargetRecipient());
        dto.setStatus(feedback.getStatus());
        dto.setAdminAcknowledgement(feedback.getAdminAcknowledgement());

        if (feedback.getCreatedAt() != null) {
            dto.setSubmittedAt(feedback.getCreatedAt().format(FORMATTER));
        }

        if (feedback.getParent() != null) {
            dto.setParentName(feedback.getParent().getParentName());
        }

        if (feedback.getStudent() != null) {
            Student s = feedback.getStudent();
            if (s.getUser() != null) {
                String fullName = s.getUser().getFirstName() + (s.getUser().getLastName() != null ? " " + s.getUser().getLastName() : "");
                dto.setStudentName(fullName);
            }
            if (s.getSchoolClass() != null) {
                dto.setStudentClass(s.getSchoolClass().getName());
            }
        }

        // Determine Teacher Name & Teacher Subject handling
        String teacherName = "N/A";
        String teacherSubject = "N/A";

        if (feedback.getTeacher() != null) {
            Teacher t = feedback.getTeacher();
            if (t.getUser() != null) {
                teacherName = t.getUser().getFirstName() + (t.getUser().getLastName() != null ? " " + t.getUser().getLastName() : "");
            }
            // Find subject handled by teacher
            List<ClassSectionSubject> cssList = classSectionSubjectRepository.findAll().stream()
                    .filter(css -> css.getTeacher() != null && css.getTeacher().getId().equals(t.getId()) && css.getSubject() != null)
                    .collect(Collectors.toList());
            if (!cssList.isEmpty()) {
                teacherSubject = cssList.get(0).getSubject().getSubjectName();
            }
        } else if (feedback.getTargetRecipient() != null && !feedback.getTargetRecipient().isEmpty()) {
            teacherName = feedback.getTargetRecipient();
            if (feedback.getCategory() != null && feedback.getCategory().contains("Appreciation")) {
                teacherSubject = "Mathematics / General";
            } else {
                teacherSubject = "General";
            }
        }

        dto.setTeacherName(teacherName);
        dto.setTeacherSubject(teacherSubject);

        return dto;
    }
}
