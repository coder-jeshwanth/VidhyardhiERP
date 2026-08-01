package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.ParentAcademicRecordResponseDto;
import com.vidhyardhi.backend.dto.ParentAssessmentResponseDto;
import com.vidhyardhi.backend.entity.AcademicYear;
import com.vidhyardhi.backend.entity.Assessment;
import com.vidhyardhi.backend.entity.Grade;
import com.vidhyardhi.backend.entity.MapAssessmentMarks;
import com.vidhyardhi.backend.entity.MappedAssessmentClass;
import com.vidhyardhi.backend.entity.Parent;
import com.vidhyardhi.backend.entity.Student;
import com.vidhyardhi.backend.exceptions.AssessmentException;
import com.vidhyardhi.backend.repository.GradeRepository;
import com.vidhyardhi.backend.repository.MapAssessmentMarksRepository;
import com.vidhyardhi.backend.repository.MappedAssessmentClassRepository;
import com.vidhyardhi.backend.repository.ParentRepository;
import com.vidhyardhi.backend.repository.StudentRepository;
import com.vidhyardhi.backend.util.JwtUtil;
import com.vidhyardhi.backend.dto.SubjectResponseDto;
import com.vidhyardhi.backend.dto.ParentAssignmentResponseDto;
import com.vidhyardhi.backend.dto.AssignmentSubmissionRequest;
import com.vidhyardhi.backend.entity.ClassSectionSubject;
import com.vidhyardhi.backend.entity.StudentAssignment;
import com.vidhyardhi.backend.entity.Assignment;
import com.vidhyardhi.backend.repository.ClassSectionSubjectRepository;
import com.vidhyardhi.backend.repository.StudentAssignmentRepository;
import com.vidhyardhi.backend.repository.AssignmentRepository;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.io.IOException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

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

    @Autowired
    private MappedAssessmentClassRepository mappedAssessmentClassRepository;

    @Autowired
    private MapAssessmentMarksRepository mapAssessmentMarksRepository;

    @Autowired
    private GradeRepository gradeRepository;

    @Autowired
    private ClassSectionSubjectRepository classSectionSubjectRepository;

    @Autowired
    private StudentAssignmentRepository studentAssignmentRepository;

    @Autowired
    private AssignmentRepository assignmentRepository;

    @Autowired
    private S3Service s3Service;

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

    private void verifyRelationship(List<Parent> parents, Long studentId) {
        boolean isParentOfStudent = parents.stream()
                .anyMatch(p -> p.getStudent() != null && p.getStudent().getId().equals(studentId));

        if (!isParentOfStudent) {
            Student student = studentRepository.findById(studentId)
                    .orElseThrow(() -> new AssessmentException(404, "Student not found"));
            if (student.getUser() != null) {
                Long userId = student.getUser().getId();
                boolean matchesAnyRecord = parents.stream()
                        .filter(p -> p.getStudent() != null && p.getStudent().getUser() != null)
                        .anyMatch(p -> p.getStudent().getUser().getId().equals(userId));
                if (matchesAnyRecord) {
                    return;
                }
            }
            throw new AssessmentException(403, "Access Denied: You do not have permission to view this student's details");
        }
    }

    public ApiResponse getStudentTimetable(String authHeader, Long studentId) {
        List<Parent> parents = verifyParentAndGetParents(authHeader);
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new AssessmentException(404, "Student not found"));
        verifyRelationship(parents, studentId);

        if (student.getSchoolClass() == null) {
            throw new AssessmentException(404, "Student is not assigned to any class");
        }
        Long classId = student.getSchoolClass().getId();
        Long sectionId = student.getClassSection() != null ? student.getClassSection().getId() : null;

        return timetableService.getGrid(classId, sectionId);
    }

    public ApiResponse getAcademicRecords(String authHeader, Long studentId) {
        List<Parent> parents = verifyParentAndGetParents(authHeader);
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new AssessmentException(404, "Student not found"));
        verifyRelationship(parents, studentId);

        if (student.getUser() == null) {
            List<ParentAcademicRecordResponseDto> single = new ArrayList<>();
            String ayStr = formatAcademicYearShort(student.getAcademicYear());
            String className = student.getSchoolClass() != null ? student.getSchoolClass().getName() : "N/A";
            Long classId = student.getSchoolClass() != null ? student.getSchoolClass().getId() : null;
            Long ayId = student.getAcademicYear() != null ? student.getAcademicYear().getId() : null;
            single.add(new ParentAcademicRecordResponseDto(student.getId(), classId, className, ayId, ayStr));
            return new ApiResponse(200, single);
        }

        List<Student> allRecords = studentRepository.findAllByUserIdOrId(student.getUser().getId());

        List<ParentAcademicRecordResponseDto> response = allRecords.stream()
                .filter(s -> s.getSchoolClass() != null && s.getAcademicYear() != null)
                .map(s -> {
                    String ayStr = formatAcademicYearShort(s.getAcademicYear());
                    Long classId = s.getSchoolClass().getId();
                    Long ayId = s.getAcademicYear().getId();
                    return new ParentAcademicRecordResponseDto(s.getId(), classId, s.getSchoolClass().getName(), ayId, ayStr);
                })
                .collect(Collectors.toList());

        return new ApiResponse(200, response);
    }

    public ApiResponse getStudentAssessments(String authHeader, Long studentId) {
        List<Parent> parents = verifyParentAndGetParents(authHeader);
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new AssessmentException(404, "Student not found"));
        verifyRelationship(parents, studentId);

        if (student.getSchoolClass() == null) {
            throw new AssessmentException(400, "Student is not assigned to any class");
        }
        Long classId = student.getSchoolClass().getId();

        List<MappedAssessmentClass> mappedClasses = mappedAssessmentClassRepository.findBySchoolClassId(classId);
        List<Assessment> assessments = mappedClasses.stream()
                .map(MappedAssessmentClass::getAssessment)
                .filter(a -> a != null && !Boolean.TRUE.equals(a.getIsDeleted()) && !Boolean.FALSE.equals(a.getIsActive()))
                .collect(Collectors.toList());

        Assessment latest = assessments.stream()
                .filter(a -> a.getStartDate() != null)
                .max(Comparator.comparing(Assessment::getStartDate))
                .orElse(null);

        List<ParentAssessmentResponseDto> responseList = new ArrayList<>();

        for (Assessment assessment : assessments) {
            List<MapAssessmentMarks> marksList = mapAssessmentMarksRepository.findByFilters(studentId, assessment.getId(), classId, null);
            
            List<ParentAssessmentResponseDto.SubjectMarksDto> subjectDtos = new ArrayList<>();
            double totalObtained = 0.0;
            double totalMax = 0.0;
            int maxMarks = assessment.getMaxMarks() != null ? assessment.getMaxMarks() : 100;
            List<Grade> grades = gradeRepository.findByAssessmentId(assessment.getId());

            for (MapAssessmentMarks mark : marksList) {
                if (mark.getSubject() == null) continue;
                Double obtained = mark.getObtainedMarks() != null ? mark.getObtainedMarks() : 0.0;
                double percentage = maxMarks > 0 ? (obtained / maxMarks) * 100.0 : 0.0;
                
                String gradeName = "-";
                if (grades != null && !grades.isEmpty()) {
                    for (Grade g : grades) {
                        if (g.getFromNum() != null && g.getToNum() != null) {
                            if ((percentage >= g.getFromNum() && percentage <= g.getToNum()) ||
                                (obtained >= g.getFromNum() && obtained <= g.getToNum())) {
                                gradeName = g.getGradeName();
                                break;
                            }
                        }
                    }
                }
                
                if ("-".equals(gradeName)) {
                    if (percentage >= 90) gradeName = "A+";
                    else if (percentage >= 80) gradeName = "A";
                    else if (percentage >= 70) gradeName = "B+";
                    else if (percentage >= 60) gradeName = "B";
                    else if (percentage >= 50) gradeName = "C";
                    else if (percentage >= 35) gradeName = "D";
                    else gradeName = "F";
                }

                subjectDtos.add(new ParentAssessmentResponseDto.SubjectMarksDto(
                        mark.getSubject().getSubjectName(),
                        obtained,
                        maxMarks,
                        gradeName,
                        Math.round(percentage)
                ));

                totalObtained += obtained;
                totalMax += maxMarks;
            }

            double overallPercentage = totalMax > 0 ? (totalObtained / totalMax) * 100.0 : 0.0;
            String type = "Formative";
            if (assessment.getAssessmentName() != null && (assessment.getAssessmentName().contains("Summative") || assessment.getAssessmentName().contains("SA"))) {
                type = "Summative";
            }

            boolean isRecent = latest != null && assessment.getId().equals(latest.getId());
            String formattedDate = formatAssessmentDate(assessment.getStartDate());

            responseList.add(new ParentAssessmentResponseDto(
                    String.valueOf(assessment.getId()),
                    assessment.getAssessmentName(),
                    type,
                    formattedDate,
                    isRecent,
                    totalMax,
                    totalObtained,
                    Math.round(overallPercentage),
                    subjectDtos
            ));
        }

        return new ApiResponse(200, responseList);
    }

    private String formatAcademicYearShort(AcademicYear ay) {
        if (ay == null) return "Unknown";
        int fromYear = ay.getFromTimestamp() != null ? ay.getFromTimestamp().getYear() : 0;
        int toYear = ay.getToTimestamp() != null ? ay.getToTimestamp().getYear() : 0;
        String toYearStr = String.valueOf(toYear);
        if (toYearStr.length() >= 2) {
            return fromYear + "-" + toYearStr.substring(toYearStr.length() - 2);
        }
        return fromYear + "-" + toYear;
    }

    private String formatAssessmentDate(LocalDate date) {
        if (date == null) return "N/A";
        String monthName = date.getMonth().name();
        monthName = monthName.substring(0, 1).toUpperCase() + monthName.substring(1).toLowerCase();
        return monthName + " " + date.getYear();
    }

    public ApiResponse getStudentSubjects(String authHeader, Long studentId) {
        List<Parent> parents = verifyParentAndGetParents(authHeader);
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new AssessmentException(404, "Student not found"));
        verifyRelationship(parents, studentId);

        if (student.getSchoolClass() == null) {
            throw new AssessmentException(404, "Student is not assigned to any class");
        }

        Long classId = student.getSchoolClass().getId();
        List<ClassSectionSubject> cssList = new ArrayList<>();
        
        List<ClassSectionSubject> classWide = classSectionSubjectRepository.findBySchoolClassIdAndIsActiveTrue(classId);
        if (classWide != null) {
            cssList.addAll(classWide);
        }
        
        if (student.getClassSection() != null) {
            List<ClassSectionSubject> sectionSpecific = classSectionSubjectRepository.findByClassSection(student.getClassSection());
            if (sectionSpecific != null) {
                cssList.addAll(sectionSpecific);
            }
        }

        List<SubjectResponseDto> dtos = cssList.stream()
                .filter(css -> css.getSubject() != null && (css.getIsActive() == null || css.getIsActive()) && Boolean.TRUE.equals(css.getSubject().getIsActive()))
                .map(css -> new SubjectResponseDto(css.getSubject().getId(), css.getSubject().getSubjectName(), css.getSubject().getIsActive()))
                .collect(Collectors.toList());

        // Make list unique by subject ID
        List<SubjectResponseDto> uniqueDtos = new ArrayList<>();
        java.util.Set<Long> seenIds = new java.util.HashSet<>();
        for (SubjectResponseDto dto : dtos) {
            if (seenIds.add(dto.getSubjectId())) {
                uniqueDtos.add(dto);
            }
        }

        return new ApiResponse(200, uniqueDtos);
    }

    public ApiResponse getStudentAssignments(String authHeader, Long studentId, Long subjectId) {
        List<Parent> parents = verifyParentAndGetParents(authHeader);
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new AssessmentException(404, "Student not found"));
        verifyRelationship(parents, studentId);

        List<StudentAssignment> list = studentAssignmentRepository.findByStudentId(studentId);

        List<ParentAssignmentResponseDto> responseList = list.stream()
                .filter(sa -> sa.getAssignment() != null && !Boolean.TRUE.equals(sa.getAssignment().getIsDeleted()))
                .filter(sa -> subjectId == null || sa.getAssignment().getSubject().getId().equals(subjectId))
                .map(sa -> {
                    Assignment a = sa.getAssignment();
                    
                    // Determine status dynamically
                    String status = sa.getStatus();
                    if ("Pending".equalsIgnoreCase(status)) {
                        if (LocalDate.now().isAfter(a.getDueDate())) {
                            status = "Past Due";
                        }
                    }
                    
                    ParentAssignmentResponseDto.SubmissionDataDto submissionDto = null;
                    if ("Submitted".equalsIgnoreCase(sa.getStatus()) || "Evaluated".equalsIgnoreCase(sa.getStatus())) {
                        submissionDto = new ParentAssignmentResponseDto.SubmissionDataDto(
                            sa.getFileUrl(),
                            sa.getFileName(),
                            sa.getFileSize(),
                            sa.getDriveLink(),
                            sa.getSubmittedAt(),
                            sa.getRemarks()
                        );
                    }
                    
                    return new ParentAssignmentResponseDto(
                        a.getId(),
                        a.getSubject().getSubjectName(),
                        a.getTitle(),
                        a.getDueDate(),
                        status,
                        submissionDto
                    );
                })
                .collect(Collectors.toList());

        return new ApiResponse(200, responseList);
    }

    @Transactional
    public ApiResponse submitAssignment(String authHeader, AssignmentSubmissionRequest request) {
        List<Parent> parents = verifyParentAndGetParents(authHeader);
        Student student = studentRepository.findById(request.getStudentId())
                .orElseThrow(() -> new AssessmentException(404, "Student not found"));
        verifyRelationship(parents, request.getStudentId());

        StudentAssignment sa = studentAssignmentRepository.findByAssignmentIdAndStudentId(request.getAssignmentId(), request.getStudentId())
                .orElseThrow(() -> new AssessmentException(404, "Assignment mapping not found for student"));

        Assignment assignment = sa.getAssignment();
        if (assignment == null || Boolean.TRUE.equals(assignment.getIsDeleted())) {
            throw new AssessmentException(404, "Assignment not found or deleted");
        }

        MultipartFile file = request.getFile();
        // Validation: file is compulsory
        if (file == null || file.isEmpty()) {
            throw new AssessmentException(400, "Please upload a file.");
        }

        // Validate file size (10 MB limit)
        if (file.getSize() > 10 * 1024 * 1024) {
            throw new AssessmentException(400, "File size exceeds the 10 MB limit.");
        }

        // Validate extension: PDF, PPT, PPTX, DOC, DOCX
        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null || !originalFilename.contains(".")) {
            throw new AssessmentException(400, "Invalid file name. It must have an extension.");
        }
        String fileExtension = originalFilename.substring(originalFilename.lastIndexOf(".") + 1).toLowerCase();
        List<String> allowedExtensions = java.util.Arrays.asList("pdf", "ppt", "pptx", "doc", "docx");
        if (!allowedExtensions.contains(fileExtension)) {
            throw new AssessmentException(400, "Invalid file type. Please upload a PDF, PPT, or Word document.");
        }

        // Upload to S3 (or local fallback)
        String s3Url;
        try {
            s3Url = s3Service.uploadFile(file);
        } catch (IOException e) {
            throw new AssessmentException(500, "Failed to upload file to storage: " + e.getMessage());
        }

        // Calculate size string
        double sizeInMb = (double) file.getSize() / (1024 * 1024);
        String sizeStr;
        if (sizeInMb >= 0.1) {
            sizeStr = String.format("%.1f MB", sizeInMb);
        } else {
            sizeStr = String.format("%.1f KB", (double) file.getSize() / 1024);
        }

        // Save details in DB
        sa.setStatus("Submitted");
        sa.setSubmittedAt(LocalDateTime.now());
        sa.setFileUrl(s3Url);
        sa.setFileName(originalFilename);
        sa.setFileSize(sizeStr);
        sa.setDriveLink(request.getDriveLink());
        sa.setRemarks(request.getComments());

        studentAssignmentRepository.save(sa);

        return new ApiResponse(200, "Assignment submitted successfully");
    }

    public StudentAssignment getStudentAssignmentForDownload(String authHeader, Long studentId, Long studentAssignmentId) {
        List<Parent> parents = verifyParentAndGetParents(authHeader);
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new AssessmentException(404, "Student not found"));
        verifyRelationship(parents, studentId);

        StudentAssignment sa = studentAssignmentRepository.findById(studentAssignmentId)
                .orElseThrow(() -> new AssessmentException(404, "Student submission not found"));

        if (!sa.getStudent().getId().equals(studentId)) {
            throw new AssessmentException(403, "Access Denied: Submission does not belong to the student");
        }

        if (sa.getFileUrl() == null || sa.getFileUrl().trim().isEmpty()) {
            throw new AssessmentException(404, "No file uploaded for this assignment");
        }

        return sa;
    }
}
