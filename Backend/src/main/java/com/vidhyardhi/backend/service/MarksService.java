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
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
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

    @Autowired
    private GradeRepository gradeRepository;

    @Autowired
    private ClassSectionSubjectRepository classSectionSubjectRepository;


    private User getLoggedInUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getName())) {
            throw new AssessmentException(401, "User is not authenticated");
        }
        String identifier = auth.getName();
        return userRepository.findByEmailOrPhoneNumber(identifier, identifier)
                .orElseThrow(() -> new AssessmentException(404, "Authenticated user not found in the database"));
    }

    private String calculateGrade(Double obtainedMarks, List<Grade> grades) {
        if (obtainedMarks == null || grades == null) return null;
        for (Grade g : grades) {
            if (g.getFromNum() != null && g.getToNum() != null) {
                if (obtainedMarks >= g.getFromNum() && obtainedMarks <= g.getToNum()) {
                    return g.getGradeName();
                }
            }
        }
        return null;
    }

    private MarksResponseDto mapToResponseDto(MapAssessmentMarks marks, List<Grade> assessmentGrades) {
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

        String grade = calculateGrade(marks.getObtainedMarks(), assessmentGrades);

        Integer maxMarks = marks.getAssessment() != null && marks.getAssessment().getMaxMarks() != null ? marks.getAssessment().getMaxMarks() : 100;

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
                marks.getObtainedMarks(),
                maxMarks,
                grade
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

        ClassSectionSubject css = classSectionSubjectRepository.findById(request.getSubjectId()).orElse(null);
        if (css == null && request.getSubjectId() != null) {
            List<ClassSectionSubject> cssList = classSectionSubjectRepository.findBySchoolClassId(schoolClass.getId());
            css = cssList.stream()
                    .filter(c -> c.getSubject() != null && c.getSubject().getId().equals(request.getSubjectId()))
                    .findFirst().orElse(null);
        }
        if (css == null) {
            throw new AssessmentException(404, "Subject not found");
        }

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
                .findByAssessmentIdAndSchoolClassIdAndStudentIdAndClassSectionSubjectId(
                        assessment.getId(),
                        schoolClass.getId(),
                        student.getId(),
                        css.getId()
                );

        if (existing.isPresent()) {
            MapAssessmentMarks marks = existing.get();
            marks.setObtainedMarks(request.getObtainedMarks());
            mapAssessmentMarksRepository.save(marks);

            LogMapAssessmentMarks log = new LogMapAssessmentMarks(
                    marks,
                    loggedInUser,
                    LocalDateTime.now()
            );
            logMapAssessmentMarksRepository.save(log);
            return new ApiResponse(200, "Marks updated successfully");
        }

        MapAssessmentMarks marks = new MapAssessmentMarks(
                assessment,
                schoolClass,
                student,
                css,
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

        Long assessmentId = marks.getAssessment() != null ? marks.getAssessment().getId() : null;
        List<Grade> assessmentGrades = assessmentId != null ? gradeRepository.findByAssessmentId(assessmentId) : null;

        return new ApiResponse(200, mapToResponseDto(marks, assessmentGrades));
    }

    public ApiResponse getAllMarks() {
        List<MapAssessmentMarks> list = mapAssessmentMarksRepository.findAll();

        List<Grade> allGrades = gradeRepository.findAll();
        Map<Long, List<Grade>> gradesByAssessment = allGrades.stream()
                .filter(g -> g.getAssessment() != null)
                .collect(Collectors.groupingBy(g -> g.getAssessment().getId()));

        List<MarksResponseDto> dtos = list.stream()
                .map(m -> {
                    Long assessmentId = m.getAssessment() != null ? m.getAssessment().getId() : null;
                    List<Grade> assessmentGrades = assessmentId != null ? gradesByAssessment.get(assessmentId) : null;
                    return mapToResponseDto(m, assessmentGrades);
                })
                .collect(Collectors.toList());
        return new ApiResponse(200, dtos);
    }

    public ApiResponse getMarksByFilter(Long studentId, Long assessmentId, Long classId, Long subjectId) {
        List<MapAssessmentMarks> list = mapAssessmentMarksRepository.findByFilters(studentId, assessmentId, classId, subjectId);

        List<Grade> allGrades = gradeRepository.findAll();
        Map<Long, List<Grade>> gradesByAssessment = allGrades.stream()
                .filter(g -> g.getAssessment() != null)
                .collect(Collectors.groupingBy(g -> g.getAssessment().getId()));

        List<MarksResponseDto> dtos = list.stream()
                .map(m -> {
                    Long assId = m.getAssessment() != null ? m.getAssessment().getId() : null;
                    List<Grade> assessmentGrades = assId != null ? gradesByAssessment.get(assId) : null;
                    return mapToResponseDto(m, assessmentGrades);
                })
                .collect(Collectors.toList());
        return new ApiResponse(200, dtos);
    }

    public ApiResponse getStudentsWithMarksFilter(Long academicYearId, Long classId, Long subjectId, Long assessmentId) {
        List<Student> students = studentRepository.findBySchoolClassIdAndAcademicYearId(classId, academicYearId);
        if (students.isEmpty() && classId != null) {
            students = studentRepository.findAllBySchoolClassId(classId);
        }
        if (students.isEmpty() && (classId == null && academicYearId == null)) {
            students = studentRepository.findAllNonDeletedStudents();
        }

        Assessment assessment = assessmentId != null ? assessmentRepository.findById(assessmentId).orElse(null) : null;
        Subject resolvedSubject = subjectId != null ? subjectRepository.findById(subjectId).orElse(null) : null;
        if (resolvedSubject == null && subjectId != null) {
            Optional<ClassSectionSubject> cssOpt = classSectionSubjectRepository.findById(subjectId);
            if (cssOpt.isPresent() && cssOpt.get().getSubject() != null) {
                resolvedSubject = cssOpt.get().getSubject();
            }
        }
        final Subject subject = resolvedSubject;
        SchoolClass schoolClass = classId != null ? schoolClassRepository.findById(classId).orElse(null) : null;

        List<MapAssessmentMarks> existingMarksList = mapAssessmentMarksRepository.findByFilters(null, assessmentId, classId, subjectId);
        Map<Long, MapAssessmentMarks> marksByStudentId = existingMarksList.stream()
                .filter(m -> m.getStudent() != null && m.getStudent().getId() != null)
                .collect(Collectors.toMap(m -> m.getStudent().getId(), m -> m, (m1, m2) -> m1));

        List<Grade> assessmentGrades = assessmentId != null ? gradeRepository.findByAssessmentId(assessmentId) : null;

        List<MarksResponseDto> dtos = students.stream().map(student -> {
            MapAssessmentMarks existingMark = marksByStudentId.get(student.getId());

            String rollNo = student.getRollNo() != null ? student.getRollNo() : "";
            String studentName = "";
            if (student.getUser() != null) {
                User user = student.getUser();
                studentName = ((user.getFirstName() != null ? user.getFirstName() : "") + " " + (user.getLastName() != null ? user.getLastName() : "")).trim();
            }
            if (studentName.isEmpty()) {
                studentName = "Student " + student.getId();
            }

            Long markRecordId = existingMark != null ? existingMark.getId() : null;
            Double obtainedMarks = existingMark != null ? existingMark.getObtainedMarks() : null;
            String gradeStr = calculateGrade(obtainedMarks, assessmentGrades);

            Long assId = existingMark != null && existingMark.getAssessment() != null ? existingMark.getAssessment().getId() : assessmentId;
            String assName = existingMark != null && existingMark.getAssessment() != null ? existingMark.getAssessment().getAssessmentName() : (assessment != null ? assessment.getAssessmentName() : null);

            Long clsId = existingMark != null && existingMark.getSchoolClass() != null ? existingMark.getSchoolClass().getId() : classId;
            String clsName = existingMark != null && existingMark.getSchoolClass() != null ? existingMark.getSchoolClass().getName() : (schoolClass != null ? schoolClass.getName() : null);

            Long subId = existingMark != null && existingMark.getSubject() != null ? existingMark.getSubject().getId() : subjectId;
            String subName = existingMark != null && existingMark.getSubject() != null ? existingMark.getSubject().getSubjectName() : (subject != null ? subject.getSubjectName() : null);

            Integer maxMarks = assessment != null && assessment.getMaxMarks() != null ? assessment.getMaxMarks() : (existingMark != null && existingMark.getAssessment() != null && existingMark.getAssessment().getMaxMarks() != null ? existingMark.getAssessment().getMaxMarks() : 100);

            return new MarksResponseDto(
                    markRecordId,
                    assId,
                    assName,
                    student.getId(),
                    rollNo,
                    studentName,
                    clsId,
                    clsName,
                    subId,
                    subName,
                    obtainedMarks,
                    maxMarks,
                    gradeStr
            );
        }).collect(Collectors.toList());

        List<com.vidhyardhi.backend.dto.GradeResponseDto> gradeDtos = (assessmentGrades != null ? assessmentGrades : java.util.Collections.<Grade>emptyList()).stream()
                .map(g -> new com.vidhyardhi.backend.dto.GradeResponseDto(g.getId(), g.getGradeName(), g.getFromNum(), g.getToNum(), g.getGradeDescription()))
                .collect(Collectors.toList());

        Map<String, Object> resultData = new HashMap<>();
        resultData.put("students", dtos);
        resultData.put("grades", gradeDtos);

        return new ApiResponse(200, resultData);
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
            ClassSectionSubject css = classSectionSubjectRepository.findById(request.getSubjectId()).orElse(null);
            if (css == null && marks.getSchoolClass() != null) {
                List<ClassSectionSubject> cssList = classSectionSubjectRepository.findBySchoolClassId(marks.getSchoolClass().getId());
                css = cssList.stream()
                        .filter(c -> c.getSubject() != null && c.getSubject().getId().equals(request.getSubjectId()))
                        .findFirst().orElse(null);
            }
            if (css != null) {
                marks.setClassSectionSubject(css);
            }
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

    public ApiResponse getStudentReportCards(Long academicYearId, Long classId) {
        List<Student> students = studentRepository.findBySchoolClassIdAndAcademicYearId(classId, academicYearId);
        if (students.isEmpty() && classId != null) {
            students = studentRepository.findAllBySchoolClassId(classId);
        }

        List<Grade> allGrades = gradeRepository.findAll();
        Map<Long, List<Grade>> gradesByAssessment = allGrades.stream()
                .filter(g -> g.getAssessment() != null)
                .collect(Collectors.groupingBy(g -> g.getAssessment().getId()));

        List<MapAssessmentMarks> allClassMarks = classId != null ? mapAssessmentMarksRepository.findBySchoolClassId(classId) : Collections.emptyList();
        Map<Long, List<MapAssessmentMarks>> marksByStudent = allClassMarks.stream()
                .filter(m -> m.getStudent() != null && m.getStudent().getId() != null)
                .collect(Collectors.groupingBy(m -> m.getStudent().getId()));

        List<com.vidhyardhi.backend.dto.StudentReportCardDto> reports = students.stream().map(st -> {
            String rollNo = st.getRollNo() != null ? st.getRollNo() : "";
            String studentName = "";
            if (st.getUser() != null) {
                User u = st.getUser();
                studentName = ((u.getFirstName() != null ? u.getFirstName() : "") + " " + (u.getLastName() != null ? u.getLastName() : "")).trim();
            }
            if (studentName.isEmpty()) studentName = "Student " + st.getId();
            String className = st.getSchoolClass() != null ? st.getSchoolClass().getName() : "";
            AcademicYear ay = st.getAcademicYear();
            String ayTitle = (ay != null && ay.getFromTimestamp() != null && ay.getToTimestamp() != null)
                    ? ay.getFromTimestamp().getYear() + "-" + ay.getToTimestamp().getYear()
                    : "";

            List<MapAssessmentMarks> stMarks = marksByStudent.getOrDefault(st.getId(), java.util.Collections.emptyList());
            Map<Long, List<MapAssessmentMarks>> marksByAss = stMarks.stream()
                    .filter(m -> m.getAssessment() != null && m.getAssessment().getId() != null)
                    .collect(Collectors.groupingBy(m -> m.getAssessment().getId()));

            List<com.vidhyardhi.backend.dto.StudentReportAssessmentDto> assessmentDtos = marksByAss.entrySet().stream().map(entry -> {
                Long assId = entry.getKey();
                List<MapAssessmentMarks> assMarksList = entry.getValue();
                Assessment ass = assMarksList.get(0).getAssessment();
                String assName = ass != null ? ass.getAssessmentName() : "Assessment " + assId;
                Integer maxMarks = (ass != null && ass.getMaxMarks() != null) ? ass.getMaxMarks() : 100;

                List<Grade> assGrades = gradesByAssessment.get(assId);

                double totalObtained = 0.0;
                List<com.vidhyardhi.backend.dto.StudentReportSubjectDto> subDtos = new java.util.ArrayList<>();
                for (MapAssessmentMarks m : assMarksList) {
                    Subject sub = m.getSubject();
                    if (sub != null) {
                        Double obt = m.getObtainedMarks();
                        if (obt != null) totalObtained += obt;
                        String gradeStr = calculateGrade(obt, assGrades);
                        subDtos.add(new com.vidhyardhi.backend.dto.StudentReportSubjectDto(
                                sub.getId(),
                                sub.getSubjectName(),
                                obt,
                                maxMarks,
                                gradeStr
                        ));
                    }
                }

                int totalMax = subDtos.size() * maxMarks;
                return new com.vidhyardhi.backend.dto.StudentReportAssessmentDto(
                        assId,
                        assName,
                        totalObtained,
                        totalMax,
                        subDtos
                );
            }).collect(Collectors.toList());

            return new com.vidhyardhi.backend.dto.StudentReportCardDto(
                    st.getId(),
                    studentName,
                    rollNo,
                    className,
                    ayTitle,
                    assessmentDtos
            );
        }).collect(Collectors.toList());

        return new ApiResponse(200, reports);
    }
}
