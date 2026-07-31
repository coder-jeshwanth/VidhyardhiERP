package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.AssignmentOverviewDto;
import com.vidhyardhi.backend.dto.AssignmentRequest;
import com.vidhyardhi.backend.dto.AssignmentResponseDto;
import com.vidhyardhi.backend.dto.UpdateAssignmentRequest;
import com.vidhyardhi.backend.entity.*;
import com.vidhyardhi.backend.exceptions.AssessmentException;
import com.vidhyardhi.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class AssignmentService {

    @Autowired
    private AssignmentRepository assignmentRepository;

    @Autowired
    private StudentAssignmentRepository studentAssignmentRepository;

    @Autowired
    private AcademicYearRepository academicYearRepository;

    @Autowired
    private SchoolClassRepository schoolClassRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    @Autowired
    private TeacherRepository teacherRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ClassSectionSubjectRepository classSectionSubjectRepository;

    @Autowired
    private ClassSectionRepository classSectionRepository;

    @Autowired
    private TeacherSubjectMappingRepository teacherSubjectMappingRepository;

    private User getLoggedInUser() {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getName())) {
            throw new AssessmentException(401, "User is not authenticated");
        }
        String identifier = auth.getName();
        return userRepository.findByEmailOrPhoneNumber(identifier, identifier)
                .orElseThrow(() -> new AssessmentException(404, "Authenticated user not found in the database"));
    }

    private void verifyAssignmentPermission(Long schoolClassId, Long subjectId, Long teacherId) {
        User user = getLoggedInUser();

        // 1. Admin role always allowed
        if (user.getRole() == com.vidhyardhi.backend.enums.Role.Admin) {
            return;
        }

        // 2. Only Teachers can manage assignments
        if (user.getRole() != com.vidhyardhi.backend.enums.Role.Teacher) {
            throw new AssessmentException(403, "Access Denied: Only teachers or admins can manage assignments");
        }

        // 3. Find Teacher profile linked to the logged-in user
        Teacher loggedInTeacher = teacherRepository.findByUserIdOrId(user.getId())
                .orElseThrow(() -> new AssessmentException(403, "Access Denied: Teacher profile not found"));

        // 4. Verify the logged-in teacher is creating/updating the assignment for themselves
        if (!loggedInTeacher.getId().equals(teacherId)) {
            throw new AssessmentException(403, "Access Denied: You cannot create or post assignments on behalf of other teachers.");
        }

        // 5. Verify mapping exists
        validateMapping(schoolClassId, subjectId, teacherId);
    }

    private void validateMapping(Long schoolClassId, Long subjectId, Long teacherId) {
        // 1. Fetch class section subjects for this class (both class-wide and section-specific)
        List<ClassSectionSubject> cssList = new ArrayList<>();
        List<ClassSectionSubject> classGeneralCss = classSectionSubjectRepository.findBySchoolClassId(schoolClassId);
        if (classGeneralCss != null) {
            cssList.addAll(classGeneralCss);
        }
        
        List<ClassSection> sections = classSectionRepository.findBySchoolClassId(schoolClassId);
        if (sections != null && !sections.isEmpty()) {
            List<ClassSectionSubject> sectionSpecificCss = classSectionSubjectRepository.findByClassSectionIn(sections);
            if (sectionSpecificCss != null) {
                cssList.addAll(sectionSpecificCss);
            }
        }

        List<ClassSectionSubject> matchingCss = cssList.stream()
                .filter(css -> css.getSubject() != null && css.getSubject().getId().equals(subjectId))
                .filter(css -> css.getIsActive() == null || css.getIsActive())
                .collect(java.util.stream.Collectors.toList());
        if (matchingCss.isEmpty()) {
            throw new AssessmentException(400, "The specified class is not mapped to the specified subject.");
        }
        // 2. Fetch mappings for teacher (null-safe on isActive)
        List<TeacherSubjectMapping> mappings = teacherSubjectMappingRepository.findByTeacherId(teacherId);
        boolean isMapped = mappings.stream()
                .filter(m -> m.getIsActive() == null || m.getIsActive())
                .anyMatch(m -> m.getClassSectionSubject() != null &&
                               matchingCss.stream().anyMatch(css -> css.getId().equals(m.getClassSectionSubject().getId())));
        // 3. Fallback check: verify if ClassSectionSubject directly references this teacher
        if (!isMapped) {
            isMapped = matchingCss.stream().anyMatch(css -> css.getTeacher() != null && css.getTeacher().getId().equals(teacherId));
        }
        if (!isMapped) {
            throw new AssessmentException(403, "Access Denied: The teacher is not assigned to this class and subject.");
        }
    }

    @Transactional
    public ApiResponse recordAssignment(AssignmentRequest request) {
        if (request.getTitle() == null || request.getTitle().trim().isEmpty()) {
            throw new AssessmentException(400, "Assignment title is required");
        }
        if (request.getAcademicYearId() == null) {
            throw new AssessmentException(400, "Academic year is required");
        }
        if (request.getClassSectionsSubjectsId() == null) {
            throw new AssessmentException(400, "Class Sections Subjects ID is required");
        }
        if (request.getDueDate() == null) {
            throw new AssessmentException(400, "Due date is required");
        }

        Teacher teacher = null;
        if (request.getTeacherId() != null) {
            teacher = teacherRepository.findById(request.getTeacherId()).orElse(null);
        }

        TeacherSubjectMapping tsm = null;
        if (request.getTeacherSubjectMappingId() != null) {
            tsm = teacherSubjectMappingRepository.findById(request.getTeacherSubjectMappingId()).orElse(null);
        }

        if (teacher == null && tsm != null) {
            teacher = tsm.getTeacher();
        }

        ClassSectionSubject css = classSectionSubjectRepository.findById(request.getClassSectionsSubjectsId())
                .orElseThrow(() -> new AssessmentException(404, "Class Section Subject not found"));

        if (teacher == null && css.getTeacher() != null) {
            teacher = css.getTeacher();
        }
        if (teacher == null && request.getTeacherSubjectMappingId() != null) {
            teacher = teacherRepository.findById(request.getTeacherSubjectMappingId()).orElse(null);
        }
        if (teacher == null) {
            throw new AssessmentException(404, "Teacher profile associated with the specified ID not found");
        }

        SchoolClass schoolClass = css.getSchoolClass();
        if (schoolClass == null) {
            throw new AssessmentException(404, "School class associated with the mapping not found");
        }

        Subject subject = css.getSubject();
        if (subject == null) {
            throw new AssessmentException(404, "Subject associated with the mapping not found");
        }

        // Verify that the teacher has permission and is mapped to the class & subject
        verifyAssignmentPermission(schoolClass.getId(), subject.getId(), teacher.getId());

        AcademicYear academicYear = academicYearRepository.findById(request.getAcademicYearId())
                .orElseThrow(() -> new AssessmentException(404, "Academic year not found"));

        Assignment assignment = new Assignment(
                request.getTitle().trim(),
                academicYear,
                schoolClass,
                subject,
                teacher,
                request.getDueDate()
        );

        assignment = assignmentRepository.save(assignment);

        // Fetch all active students in the class
        List<Student> classStudents = studentRepository.findAllBySchoolClassId(schoolClass.getId());

        for (Student student : classStudents) {
            StudentAssignment studentAssignment = new StudentAssignment(
                    assignment,
                    student,
                    "Pending"
            );
            studentAssignmentRepository.save(studentAssignment);
        }

        return new ApiResponse(200, "Assignment created successfully");
    }

    public ApiResponse getOverview(Long academicYearId, Long classId, Long subjectId, String status, Long teacherSubjectMappingId) {
        Long resolvedAcademicYearId = academicYearId;
        Long resolvedClassId = classId;
        Long resolvedSubjectId = subjectId;
        Long resolvedTeacherId = null;

        if (teacherSubjectMappingId != null) {
            TeacherSubjectMapping tsm = teacherSubjectMappingRepository.findById(teacherSubjectMappingId).orElse(null);
            if (tsm != null && tsm.getClassSectionSubject() != null) {
                if (academicYearId == null && tsm.getClassSectionSubject().getAcademicYear() != null) {
                    resolvedAcademicYearId = tsm.getClassSectionSubject().getAcademicYear().getId();
                }
                if (classId == null && tsm.getClassSectionSubject().getSchoolClass() != null) {
                    resolvedClassId = tsm.getClassSectionSubject().getSchoolClass().getId();
                }
                if (subjectId == null && tsm.getClassSectionSubject().getSubject() != null) {
                    resolvedSubjectId = tsm.getClassSectionSubject().getSubject().getId();
                }
                resolvedTeacherId = tsm.getTeacher() != null ? tsm.getTeacher().getId() : null;
            } else {
                resolvedTeacherId = teacherSubjectMappingId;
            }
        }

        List<Assignment> assignments = assignmentRepository.findByFilters(resolvedAcademicYearId, resolvedClassId, resolvedSubjectId, resolvedTeacherId);

        List<AssignmentResponseDto> dtos = new ArrayList<>();
        int activeCount = 0;
        int completedCount = 0;

        LocalDate today = LocalDate.now();

        for (Assignment a : assignments) {
            long totalStudents = studentRepository.findAllBySchoolClassId(a.getSchoolClass().getId()).size();
            long submittedCount = studentAssignmentRepository.countByAssignmentIdAndStatus(a.getId(), "Submitted");

            double percentage = totalStudents > 0 ? ((double) submittedCount / totalStudents) * 100 : 0.0;
            percentage = Math.round(percentage * 10.0) / 10.0;

            String assignmentStatus = "Active";
            if (totalStudents > 0 && submittedCount == totalStudents) {
                assignmentStatus = "Completed";
            } else if (today.isAfter(a.getDueDate())) {
                assignmentStatus = "Overdue";
            }

            if ("Completed".equals(assignmentStatus)) {
                completedCount++;
            } else if ("Active".equals(assignmentStatus)) {
                activeCount++;
            }

            if (status != null && !status.isEmpty() && !"All Status".equalsIgnoreCase(status)) {
                if (!assignmentStatus.equalsIgnoreCase(status)) {
                    continue;
                }
            }

            String teacherName = "";
            if (a.getTeacher() != null && a.getTeacher().getUser() != null) {
                User u = a.getTeacher().getUser();
                teacherName = (u.getFirstName() != null ? u.getFirstName() : "") + " " + (u.getLastName() != null ? u.getLastName() : "");
                teacherName = teacherName.trim();
            }

            AssignmentResponseDto dto = new AssignmentResponseDto(
                    a.getId(),
                    a.getTitle(),
                    a.getSchoolClass().getName(),
                    a.getSubject().getSubjectName(),
                    teacherName,
                    a.getDueDate(),
                    submittedCount,
                    totalStudents,
                    percentage,
                    assignmentStatus
            );
            dto.setTeacherId(a.getTeacher() != null ? a.getTeacher().getId() : null);
            dto.setSchoolClassId(a.getSchoolClass() != null ? a.getSchoolClass().getId() : null);
            dto.setSubjectId(a.getSubject() != null ? a.getSubject().getId() : null);
            dto.setIsAccepting(a.getIsAccepting());

            dtos.add(dto);
        }

        int totalAssignments = assignments.size();

        AssignmentOverviewDto overview = new AssignmentOverviewDto(
                totalAssignments,
                activeCount,
                completedCount,
                dtos
        );

        return new ApiResponse(200, overview);
    }


    @Transactional
    public ApiResponse updateAssignment(Long id, UpdateAssignmentRequest request) {
        Assignment assignment = assignmentRepository.findById(id)
                .orElseThrow(() -> new AssessmentException(404, "Assignment not found"));

        // 1. Verify that the logged-in user has permission for the original teacher if they are a teacher
        User user = getLoggedInUser();
        if (user.getRole() == com.vidhyardhi.backend.enums.Role.Teacher) {
            Teacher loggedInTeacher = teacherRepository.findByUserIdOrId(user.getId())
                    .orElseThrow(() -> new AssessmentException(403, "Access Denied: Teacher profile not found"));
            if (!assignment.getTeacher().getId().equals(loggedInTeacher.getId())) {
                throw new AssessmentException(403, "Access Denied: You cannot modify another teacher's assignment.");
            }
        }

        if (request.getTitle() != null && !request.getTitle().trim().isEmpty()) {
            assignment.setTitle(request.getTitle().trim());
        }
        if (request.getDueDate() != null) {
            assignment.setDueDate(request.getDueDate());
        }
        if (request.getTeacherId() != null) {
            Teacher teacher = teacherRepository.findById(request.getTeacherId())
                    .orElseThrow(() -> new AssessmentException(404, "Teacher not found"));
            assignment.setTeacher(teacher);
        }
        if (request.getIsAccepting() != null) {
            assignment.setIsAccepting(request.getIsAccepting());
        }

        assignmentRepository.save(assignment);
        return new ApiResponse(200, "Assignment updated successfully");
    }

    @Transactional
    public ApiResponse toggleAccepting(Long id) {
        Assignment assignment = assignmentRepository.findById(id)
                .orElseThrow(() -> new AssessmentException(404, "Assignment not found"));

        assignment.setIsAccepting(!Boolean.TRUE.equals(assignment.getIsAccepting()));
        assignmentRepository.save(assignment);
        return new ApiResponse(200, "Assignment submission status toggled successfully");
    }

    @Transactional
    public ApiResponse deleteAssignment(Long id) {
        Assignment assignment = assignmentRepository.findById(id)
                .orElseThrow(() -> new AssessmentException(404, "Assignment not found"));

        User user = getLoggedInUser();
        if (user.getRole() == com.vidhyardhi.backend.enums.Role.Teacher) {
            Teacher loggedInTeacher = teacherRepository.findByUserIdOrId(user.getId())
                    .orElseThrow(() -> new AssessmentException(403, "Access Denied: Teacher profile not found"));
            if (!assignment.getTeacher().getId().equals(loggedInTeacher.getId())) {
                throw new AssessmentException(403, "Access Denied: You cannot delete another teacher's assignment.");
            }
        }

        assignment.setIsDeleted(true);
        assignment.setIsActive(false);
        assignmentRepository.save(assignment);

        return new ApiResponse(200, "Assignment deleted successfully");
    }
}
