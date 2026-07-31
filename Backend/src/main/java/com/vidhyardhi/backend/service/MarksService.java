package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.*;
import com.vidhyardhi.backend.entity.*;
import com.vidhyardhi.backend.exceptions.AssessmentException;
import com.vidhyardhi.backend.exceptions.MarksInvalidException;
import com.vidhyardhi.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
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
    private ClassSectionSubjectRepository classSectionSubjectRepository;

    @Autowired
    private LogMapAssessmentMarksRepository logMapAssessmentMarksRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private GradeRepository gradeRepository;

    @Autowired
    private AcademicYearRepository academicYearRepository;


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

    private ClassSectionSubject resolveClassSectionSubject(Long id, Long classId) {
        if (id == null) return null;
        Optional<ClassSectionSubject> cssOpt = classSectionSubjectRepository.findById(id);
        if (cssOpt.isPresent()) {
            return cssOpt.get();
        }
        if (classId != null) {
            List<ClassSectionSubject> list = classSectionSubjectRepository.findBySchoolClassId(classId);
            if (list != null) {
                for (ClassSectionSubject css : list) {
                    if (css.getSubject() != null && css.getSubject().getId().equals(id)) {
                        return css;
                    }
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
        Integer maxMarks = marks.getAssessment() != null ? marks.getAssessment().getMaxMarks() : null;

        Long cssId = marks.getClassSectionSubject() != null ? marks.getClassSectionSubject().getId() : null;
        Long subjectId = marks.getSubject() != null ? marks.getSubject().getId() : null;
        String subjectName = marks.getSubject() != null ? marks.getSubject().getSubjectName() : null;

        MarksResponseDto dto = new MarksResponseDto(
                marks.getId(),
                marks.getAssessment() != null ? marks.getAssessment().getId() : null,
                marks.getAssessment() != null ? marks.getAssessment().getAssessmentName() : null,
                marks.getStudent() != null ? marks.getStudent().getId() : null,
                rollNo,
                studentName,
                marks.getSchoolClass() != null ? marks.getSchoolClass().getId() : null,
                marks.getSchoolClass() != null ? marks.getSchoolClass().getName() : null,
                subjectId,
                subjectName,
                marks.getObtainedMarks(),
                maxMarks,
                grade
        );
        dto.setClassSectionSubjectId(cssId);
        return dto;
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

        Long reqCssOrSubId = request.getClassSectionSubjectId() != null ? request.getClassSectionSubjectId() : request.getSubjectId();
        ClassSectionSubject css = resolveClassSectionSubject(reqCssOrSubId, schoolClass.getId());

        if (css == null) {
            throw new AssessmentException(404, "ClassSectionSubject not found for ID: " + reqCssOrSubId);
        }

        // Validate student belongs to class
        if (student.getSchoolClass() == null || !student.getSchoolClass().getId().equals(schoolClass.getId())) {
            throw new AssessmentException(400, "Student does not belong to class: " + schoolClass.getId());
        }

        // Validate obtained marks
        if (request.getObtainedMarks() != null) {
            if (request.getObtainedMarks() < 0 || request.getObtainedMarks() > assessment.getMaxMarks()) {
                throw new MarksInvalidException("Obtained marks must be between 0 and " + assessment.getMaxMarks());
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
            throw new AssessmentException(400, "Marks entry already exists for this assessment, class, student, and subject. Use update API instead.");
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

    public ApiResponse fetchStudentsWithMarksFilter(Long academicYearId, Long classId, Long subjectId, Long assessmentId) {
        if (classId == null || subjectId == null || assessmentId == null) {
            throw new AssessmentException(400, "classId, subjectId, and assessmentId are required.");
        }

        Assessment assessment = assessmentRepository.findById(assessmentId)
                .orElseThrow(() -> new AssessmentException(404, "Assessment not found"));

        SchoolClass schoolClass = schoolClassRepository.findById(classId)
                .orElseThrow(() -> new AssessmentException(404, "School Class not found"));

        ClassSectionSubject css = resolveClassSectionSubject(subjectId, classId);
        Long actualSubjectId = css != null && css.getSubject() != null ? css.getSubject().getId() : subjectId;
        String subjectName = css != null && css.getSubject() != null ? css.getSubject().getSubjectName() : "";
        if (css == null && subjectName.isEmpty()) {
            Subject sub = subjectRepository.findById(subjectId).orElse(null);
            if (sub != null) {
                subjectName = sub.getSubjectName();
            }
        }

        // Fetch grades defined for this assessment
        List<Grade> grades = gradeRepository.findByAssessmentId(assessmentId);
        List<GradeResponseDto> gradeDtos = grades.stream()
                .map(g -> new GradeResponseDto(g.getId(), g.getGradeName(), g.getFromNum(), g.getToNum(), g.getGradeDescription()))
                .collect(Collectors.toList());

        // Fetch all non-deleted students belonging to this class
        List<Student> students = studentRepository.findAllBySchoolClassId(classId);

        // Fetch existing marks records for this assessment, class, and subject filter
        List<MapAssessmentMarks> existingMarks = mapAssessmentMarksRepository
                .findByFilters(null, assessmentId, classId, subjectId);

        Map<Long, MapAssessmentMarks> marksByStudentId = existingMarks.stream()
                .filter(m -> m.getStudent() != null)
                .collect(Collectors.toMap(m -> m.getStudent().getId(), m -> m, (existing, replacement) -> existing));

        List<MarksResponseDto> studentDtos = new ArrayList<>();

        for (Student s : students) {
            String studentName = "";
            if (s.getUser() != null) {
                studentName = ((s.getUser().getFirstName() != null ? s.getUser().getFirstName() : "") + " " +
                               (s.getUser().getLastName() != null ? s.getUser().getLastName() : "")).trim();
            }
            String rollNo = s.getRollNo() != null ? s.getRollNo() : "";

            MapAssessmentMarks mark = marksByStudentId.get(s.getId());

            if (mark != null) {
                Double obtainedMarks = mark.getObtainedMarks();
                String grade = calculateGrade(obtainedMarks, grades);

                Long markSubId = mark.getSubject() != null ? mark.getSubject().getId() : actualSubjectId;
                String markSubName = mark.getSubject() != null ? mark.getSubject().getSubjectName() : subjectName;
                Long markCssId = mark.getClassSectionSubject() != null ? mark.getClassSectionSubject().getId() : (css != null ? css.getId() : subjectId);

                MarksResponseDto dto = new MarksResponseDto(
                        mark.getId(),
                        assessment.getId(),
                        assessment.getAssessmentName(),
                        s.getId(),
                        rollNo,
                        studentName,
                        schoolClass.getId(),
                        schoolClass.getName(),
                        markSubId,
                        markSubName,
                        obtainedMarks,
                        assessment.getMaxMarks(),
                        grade
                );
                dto.setClassSectionSubjectId(markCssId);
                studentDtos.add(dto);
            } else {
                // Marks NOT marked yet -> obtained_marks is null
                MarksResponseDto dto = new MarksResponseDto(
                        null,
                        assessment.getId(),
                        assessment.getAssessmentName(),
                        s.getId(),
                        rollNo,
                        studentName,
                        schoolClass.getId(),
                        schoolClass.getName(),
                        actualSubjectId,
                        subjectName,
                        null, // obtained_marks is null when not marked
                        assessment.getMaxMarks(),
                        null  // grade is null when not marked
                );
                dto.setClassSectionSubjectId(css != null ? css.getId() : subjectId);
                studentDtos.add(dto);
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("students", studentDtos);
        result.put("grades", gradeDtos);

        return new ApiResponse(200, result);
    }

    public ApiResponse getStudentReportCards(Long academicYearId, Long classId) {
        if (classId == null) {
            throw new AssessmentException(400, "classId is required.");
        }

        SchoolClass schoolClass = schoolClassRepository.findById(classId)
                .orElseThrow(() -> new AssessmentException(404, "School Class not found"));

        String academicYearStr = "";
        if (schoolClass.getAcademicYear() != null && schoolClass.getAcademicYear().getFromTimestamp() != null && schoolClass.getAcademicYear().getToTimestamp() != null) {
            academicYearStr = schoolClass.getAcademicYear().getFromTimestamp().getYear() + "-" + schoolClass.getAcademicYear().getToTimestamp().getYear();
        } else if (academicYearId != null) {
            AcademicYear ay = academicYearRepository.findById(academicYearId).orElse(null);
            if (ay != null && ay.getFromTimestamp() != null && ay.getToTimestamp() != null) {
                academicYearStr = ay.getFromTimestamp().getYear() + "-" + ay.getToTimestamp().getYear();
            }
        }

        // Fetch active students in class
        List<Student> students = studentRepository.findAllBySchoolClassId(classId);

        // Fetch non-deleted assessments
        List<Assessment> assessments = assessmentRepository.findAll().stream()
                .filter(a -> !Boolean.TRUE.equals(a.getIsDeleted()))
                .filter(a -> academicYearId == null || (a.getAcademicYear() != null && a.getAcademicYear().getId().equals(academicYearId)))
                .collect(Collectors.toList());

        // Fetch class section subjects mapped to this class
        List<ClassSectionSubject> cssList = classSectionSubjectRepository.findBySchoolClassId(classId);
        Map<Long, Subject> subjectMap = new LinkedHashMap<>();
        if (cssList != null) {
            for (ClassSectionSubject css : cssList) {
                if (css.getSubject() != null) {
                    subjectMap.putIfAbsent(css.getSubject().getId(), css.getSubject());
                }
            }
        }

        // Fetch all existing marks for this class
        List<MapAssessmentMarks> classMarks = mapAssessmentMarksRepository.findBySchoolClassId(classId);

        List<Grade> allGrades = gradeRepository.findAll();
        Map<Long, List<Grade>> gradesByAssessment = allGrades.stream()
                .filter(g -> g.getAssessment() != null)
                .collect(Collectors.groupingBy(g -> g.getAssessment().getId()));

        // Lookup map: studentId_assessmentId_subjectId -> MapAssessmentMarks
        Map<String, MapAssessmentMarks> markLookup = new HashMap<>();
        for (MapAssessmentMarks m : classMarks) {
            if (m.getStudent() != null && m.getAssessment() != null && m.getSubject() != null) {
                String key = m.getStudent().getId() + "_" + m.getAssessment().getId() + "_" + m.getSubject().getId();
                markLookup.put(key, m);
            }
        }

        List<StudentReportCardDto> reports = new ArrayList<>();

        for (Student s : students) {
            String studentName = "";
            if (s.getUser() != null) {
                studentName = ((s.getUser().getFirstName() != null ? s.getUser().getFirstName() : "") + " " +
                               (s.getUser().getLastName() != null ? s.getUser().getLastName() : "")).trim();
            }
            String rollNo = s.getRollNo() != null ? s.getRollNo() : "";

            List<StudentReportAssessmentDto> assessmentDtos = new ArrayList<>();

            for (Assessment ass : assessments) {
                int maxMarksPerSubject = ass.getMaxMarks() != null ? ass.getMaxMarks() : 100;
                List<Grade> assGrades = gradesByAssessment.get(ass.getId());

                double totalObtained = 0.0;
                int totalMax = 0;
                boolean hasAnyMarks = false;

                List<StudentReportSubjectDto> subjectDtos = new ArrayList<>();

                for (Subject sub : subjectMap.values()) {
                    String key = s.getId() + "_" + ass.getId() + "_" + sub.getId();
                    MapAssessmentMarks mark = markLookup.get(key);

                    Double obt = mark != null ? mark.getObtainedMarks() : null;
                    if (obt != null) {
                        totalObtained += obt;
                        hasAnyMarks = true;
                    }
                    totalMax += maxMarksPerSubject;

                    String grade = calculateGrade(obt, assGrades);

                    subjectDtos.add(new StudentReportSubjectDto(
                            sub.getId(),
                            sub.getSubjectName(),
                            obt,
                            maxMarksPerSubject,
                            grade
                    ));
                }

                if (!subjectDtos.isEmpty()) {
                    assessmentDtos.add(new StudentReportAssessmentDto(
                            ass.getId(),
                            ass.getAssessmentName(),
                            hasAnyMarks ? totalObtained : 0.0,
                            totalMax,
                            subjectDtos
                    ));
                }
            }

            reports.add(new StudentReportCardDto(
                    s.getId(),
                    studentName,
                    rollNo,
                    schoolClass.getName(),
                    academicYearStr,
                    assessmentDtos
            ));
        }

        return new ApiResponse(200, reports);
    }


    @Transactional
    public ApiResponse updateMark(Long id, MarksRequest request) {
        User loggedInUser = getLoggedInUser();

        MapAssessmentMarks marks = mapAssessmentMarksRepository.findById(id)
                .orElseThrow(() -> new AssessmentException(404, "Marks record not found"));

        if (request.getObtainedMarks() != null) {
            Assessment assessment = marks.getAssessment();
            if (assessment != null && (request.getObtainedMarks() < 0 || request.getObtainedMarks() > assessment.getMaxMarks())) {
                throw new MarksInvalidException("Obtained marks must be between 0 and " + assessment.getMaxMarks());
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
        if (request.getClassSectionSubjectId() != null || request.getSubjectId() != null) {
            Long reqId = request.getClassSectionSubjectId() != null ? request.getClassSectionSubjectId() : request.getSubjectId();
            ClassSectionSubject css = resolveClassSectionSubject(reqId, marks.getSchoolClass() != null ? marks.getSchoolClass().getId() : null);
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
}


