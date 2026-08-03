package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.*;
import com.vidhyardhi.backend.entity.*;
import com.vidhyardhi.backend.enums.Role;
import com.vidhyardhi.backend.enums.ParentType;
import com.vidhyardhi.backend.exceptions.TeacherConsoleException;
import com.vidhyardhi.backend.exceptions.MarksInvalidException;
import com.vidhyardhi.backend.repository.*;
import com.vidhyardhi.backend.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.time.format.DateTimeFormatter;

import java.util.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.stream.Collectors;

@Service
public class TeacherConsoleService {

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TeacherRepository teacherRepository;

    @Autowired
    private SchoolClassRepository schoolClassRepository;

    @Autowired
    private ClassSectionRepository classSectionRepository;

    @Autowired
    private ClassSectionSubjectRepository classSectionSubjectRepository;

    @Autowired
    private TeacherSubjectMappingRepository teacherSubjectMappingRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private ParentRepository parentRepository;

    @Autowired
    private MapTimetableAssessmentRepository mapTimetableAssessmentRepository;

    @Autowired
    private MapAssessmentMarksRepository mapAssessmentMarksRepository;

    @Autowired
    private LogMapAssessmentMarksRepository logMapAssessmentMarksRepository;

    @Autowired
    private AssessmentRepository assessmentRepository;

    @Autowired
    private MappedAssessmentClassRepository mappedAssessmentClassRepository;

    @Autowired
    private GradeRepository gradeRepository;

    @Autowired
    private AssignmentRepository assignmentRepository;

    @Autowired
    private StudentAssignmentRepository studentAssignmentRepository;

    @Autowired
    private AcademicYearRepository academicYearRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    @Autowired
    private TimetableSlotRepository timetableSlotRepository;

    @Autowired
    private TimePeriodRepository timePeriodRepository;

    @Value("${aws.s3.bucket-name:vidhyardhi-assignments}")
    private String bucketName;

    @Value("${aws.s3.region:us-east-1}")
    private String region;

    public User verifyTeacherAndGetUser(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new TeacherConsoleException(401, "Access Denied: Missing or invalid Authorization header");
        }
        String token = authHeader.substring(7).trim();
        String role = jwtUtil.extractRole(token);
        if (!"Teacher".equalsIgnoreCase(role)) {
            throw new TeacherConsoleException(403, "Access Denied: Role in token is not Teacher");
        }
        String email = jwtUtil.extractUsername(token);
        Optional<User> userOpt = userRepository.findByEmailOrPhoneNumber(email, email);
        if (userOpt.isEmpty()) {
            throw new TeacherConsoleException(404, "Access Denied: User not found in database");
        }
        User user = userOpt.get();
        if (user.getRole() != Role.Teacher) {
            throw new TeacherConsoleException(403, "Access Denied: User role in database is not Teacher");
        }
        if (Boolean.TRUE.equals(user.getIsDeleted())) {
            throw new TeacherConsoleException(403, "Access Denied: User account has been deleted");
        }
        if (Boolean.FALSE.equals(user.getIsActive())) {
            throw new TeacherConsoleException(403, "Access Denied: User account is inactive");
        }
        return user;
    }

    public ApiResponse getAcademicYears(String authHeader) {
        try {
            User user = verifyTeacherAndGetUser(authHeader);
            List<Teacher> teachers = teacherRepository.findAllByUserIdOrId(user.getId()).stream()
                    .filter(t -> t.getUser() != null && t.getUser().getId().equals(user.getId()))
                    .collect(Collectors.toList());

            List<TeacherConsoleAcademicYearDto> dtos = new ArrayList<>();
            Set<Long> processedYears = new HashSet<>();

            for (Teacher teacher : teachers) {
                AcademicYear ay = teacher.getAcademicYear();
                if (ay != null && !processedYears.contains(ay.getId())) {
                    processedYears.add(ay.getId());
                    String name = formatAcademicYear(ay);
                    dtos.add(new TeacherConsoleAcademicYearDto(ay.getId(), name));
                }
            }

            return new ApiResponse(200, dtos);
        } catch (TeacherConsoleException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new TeacherConsoleException(500, "Error fetching academic years: " + ex.getMessage());
        }
    }

    public ApiResponse getClasses(String authHeader, Long academicYearId) {
        try {
            User user = verifyTeacherAndGetUser(authHeader);
            List<Teacher> teachers = teacherRepository.findAllByUserIdOrId(user.getId()).stream()
                    .filter(t -> t.getUser() != null && t.getUser().getId().equals(user.getId()))
                    .collect(Collectors.toList());

            List<SchoolClass> schoolClasses = getTeacherWorkedClasses(teachers, academicYearId);

            List<TeacherConsoleClassDto> classDtos = new ArrayList<>();
            Set<Long> uniqueSubjectIds = new HashSet<>();
            int totalStudents = 0;

            for (SchoolClass sc : schoolClasses) {
                // Students count
                int studentsInClass = studentRepository.findAllBySchoolClassId(sc.getId()).size();
                totalStudents += studentsInClass;

                // Subjects list
                List<ClassSectionSubject> cssList = getActiveSubjectsForClass(sc.getId());
                List<String> subjectsConfig = new ArrayList<>();
                List<Long> teacherIds = teachers.stream().map(Teacher::getId).collect(Collectors.toList());
                for (ClassSectionSubject css : cssList) {
                    if (css.getSubject() != null && isTeacherAssignedToCss(teacherIds, css)) {
                        uniqueSubjectIds.add(css.getSubject().getId());
                        if (!subjectsConfig.contains(css.getSubject().getSubjectName())) {
                            subjectsConfig.add(css.getSubject().getSubjectName());
                        }
                    }
                }

                // Get actual Class Teacher Name
                String classTeacherName = "None";
                if (sc.getClassTeacher() != null) {
                    Teacher ct = sc.getClassTeacher();
                    Teacher fullCt = teacherRepository.findById(ct.getId()).orElse(ct);
                    if (fullCt.getUser() != null) {
                        classTeacherName = ((fullCt.getUser().getFirstName() != null ? fullCt.getUser().getFirstName() : "") + " " + 
                                            (fullCt.getUser().getLastName() != null ? fullCt.getUser().getLastName() : "")).trim();
                    }
                }

                String ayName = formatAcademicYear(sc.getAcademicYear());

                classDtos.add(new TeacherConsoleClassDto(
                        sc.getId(),
                        sc.getName(),
                        ayName,
                        classTeacherName,
                        subjectsConfig,
                        studentsInClass
                ));
            }

            TeacherConsoleClassesResponseDto responseDto = new TeacherConsoleClassesResponseDto(
                    schoolClasses.size(),
                    uniqueSubjectIds.size(),
                    totalStudents,
                    classDtos
            );

            return new ApiResponse(200, responseDto);
        } catch (TeacherConsoleException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new TeacherConsoleException(500, "Error fetching teacher console classes: " + ex.getMessage());
        }
    }

    public ApiResponse getClassDetails(String authHeader, Long classId) {
        try {
            User user = verifyTeacherAndGetUser(authHeader);

            Optional<SchoolClass> schoolClassOpt = schoolClassRepository.findById(classId);
            if (schoolClassOpt.isEmpty()) {
                throw new TeacherConsoleException(404, "School class not found");
            }
            SchoolClass schoolClass = schoolClassOpt.get();

            // Verify authorization: current teacher must be either the class teacher or a subject teacher for this class
            if (!isTeacherAuthorizedForClass(user, schoolClass)) {
                throw new TeacherConsoleException(403, "Access Denied: You are not authorized to view this class details.");
            }

            List<Teacher> teachers = teacherRepository.findAllByUserIdOrId(user.getId()).stream()
                    .filter(t -> t.getUser() != null && t.getUser().getId().equals(user.getId()))
                    .collect(Collectors.toList());
            List<Long> teacherIds = teachers.stream().map(Teacher::getId).collect(Collectors.toList());

            boolean isClassTeacher = schoolClass.getClassTeacher() != null && teacherIds.contains(schoolClass.getClassTeacher().getId());

            List<ClassSectionSubject> cssList = getActiveSubjectsForClass(classId);
            List<TeacherConsoleSubjectDto> subjectDtos = new ArrayList<>();

            for (ClassSectionSubject css : cssList) {
                if (css.getSubject() == null) continue;
                Subject subject = css.getSubject();

                // If teacher is NOT the class teacher, only show subjects where they are assigned as subject teacher
                if (!isClassTeacher && !isTeacherAssignedToCss(teacherIds, css)) {
                    continue;
                }

                // Find assigned subject teachers
                Set<Teacher> assignedTeachersSet = new HashSet<>();
                List<TeacherSubjectMapping> mappings = teacherSubjectMappingRepository.findByClassSectionSubjectId(css.getId());
                for (TeacherSubjectMapping m : mappings) {
                    if (m.getTeacher() != null && (m.getIsActive() == null || m.getIsActive())) {
                        assignedTeachersSet.add(m.getTeacher());
                    }
                }
                if (css.getTeacher() != null) {
                    assignedTeachersSet.add(css.getTeacher());
                }

                List<TeacherConsoleSubjectTeacherDto> teacherDtos = new ArrayList<>();
                for (Teacher teacher : assignedTeachersSet) {
                    Teacher fullTeacher = teacherRepository.findById(teacher.getId()).orElse(teacher);
                    String name = "";
                    if (fullTeacher.getUser() != null) {
                        name = ((fullTeacher.getUser().getFirstName() != null ? fullTeacher.getUser().getFirstName() : "") + " " + 
                                (fullTeacher.getUser().getLastName() != null ? fullTeacher.getUser().getLastName() : "")).trim();
                    }
                    
                    // Find matching teacher_subject_mapping ID
                    Long teacherSubjectMappingId = null;
                    for (TeacherSubjectMapping m : mappings) {
                        if (m.getTeacher() != null && m.getTeacher().getId().equals(teacher.getId())) {
                            teacherSubjectMappingId = m.getId();
                            break;
                        }
                    }

                    teacherDtos.add(new TeacherConsoleSubjectTeacherDto(
                            fullTeacher.getId(),
                            fullTeacher.getUser() != null ? fullTeacher.getUser().getId() : null,
                            name,
                            fullTeacher.getIdNo(),
                            css.getId(),
                            teacherSubjectMappingId
                    ));
                }

                subjectDtos.add(new TeacherConsoleSubjectDto(
                        subject.getId(),
                        subject.getSubjectName(),
                        teacherDtos
                ));
            }

            // Get actual Class Teacher Name
            String classTeacherName = "None";
            if (schoolClass.getClassTeacher() != null) {
                Teacher ct = schoolClass.getClassTeacher();
                Teacher fullCt = teacherRepository.findById(ct.getId()).orElse(ct);
                if (fullCt.getUser() != null) {
                    classTeacherName = ((fullCt.getUser().getFirstName() != null ? fullCt.getUser().getFirstName() : "") + " " + 
                                        (fullCt.getUser().getLastName() != null ? fullCt.getUser().getLastName() : "")).trim();
                }
            }

            TeacherConsoleClassDetailsDto detailsDto = new TeacherConsoleClassDetailsDto(
                    schoolClass.getId(),
                    schoolClass.getName(),
                    formatAcademicYear(schoolClass.getAcademicYear()),
                    classTeacherName,
                    subjectDtos.size(),
                    subjectDtos
            );

            return new ApiResponse(200, detailsDto);
        } catch (TeacherConsoleException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new TeacherConsoleException(500, "Error fetching class details: " + ex.getMessage());
        }
    }

    private List<SchoolClass> getTeacherClassTeacherClasses(List<Teacher> teachers, Long academicYearId) {
        Set<Long> classIds = new HashSet<>();
        List<SchoolClass> classTeacherClassesList = new ArrayList<>();

        for (Teacher t : teachers) {
            List<SchoolClass> classTeacherClasses = schoolClassRepository.findByClassTeacherId(t.getId());
            for (SchoolClass sc : classTeacherClasses) {
                if (sc != null && !classIds.contains(sc.getId())) {
                    if (academicYearId == null || (sc.getAcademicYear() != null && sc.getAcademicYear().getId().equals(academicYearId))) {
                        classIds.add(sc.getId());
                        classTeacherClassesList.add(sc);
                    }
                }
            }
        }
        return classTeacherClassesList;
    }

    private List<SchoolClass> getTeacherWorkedClasses(List<Teacher> teachers, Long academicYearId) {
        Set<Long> classIds = new HashSet<>();
        List<SchoolClass> workedClasses = new ArrayList<>();

        for (Teacher t : teachers) {
            // 1. Classes where she is the class teacher
            List<SchoolClass> classTeacherClasses = schoolClassRepository.findByClassTeacherId(t.getId());
            for (SchoolClass sc : classTeacherClasses) {
                if (sc != null && !classIds.contains(sc.getId())) {
                    if (academicYearId == null || (sc.getAcademicYear() != null && sc.getAcademicYear().getId().equals(academicYearId))) {
                        classIds.add(sc.getId());
                        workedClasses.add(sc);
                    }
                }
            }

            // 2. Classes where she is a subject teacher (direct assignment)
            List<ClassSectionSubject> directCssList = classSectionSubjectRepository.findByTeacherId(t.getId());
            for (ClassSectionSubject css : directCssList) {
                SchoolClass sc = css.getSchoolClass();
                if (sc == null && css.getClassSection() != null) {
                    sc = css.getClassSection().getSchoolClass();
                }
                if (sc != null && !classIds.contains(sc.getId())) {
                    if (academicYearId == null || (sc.getAcademicYear() != null && sc.getAcademicYear().getId().equals(academicYearId))) {
                        classIds.add(sc.getId());
                        workedClasses.add(sc);
                    }
                }
            }

            // 3. Classes where she is a subject teacher (via mapping table)
            List<TeacherSubjectMapping> mappings = teacherSubjectMappingRepository.findByTeacherId(t.getId());
            for (TeacherSubjectMapping m : mappings) {
                if (m.getClassSectionSubject() != null && (m.getIsActive() == null || m.getIsActive())) {
                    ClassSectionSubject css = m.getClassSectionSubject();
                    SchoolClass sc = css.getSchoolClass();
                    if (sc == null && css.getClassSection() != null) {
                        sc = css.getClassSection().getSchoolClass();
                    }
                    if (sc != null && !classIds.contains(sc.getId())) {
                        if (academicYearId == null || (sc.getAcademicYear() != null && sc.getAcademicYear().getId().equals(academicYearId))) {
                            classIds.add(sc.getId());
                            workedClasses.add(sc);
                        }
                    }
                }
            }
        }
        return workedClasses;
    }

    private boolean isTeacherAuthorizedForClass(User user, SchoolClass schoolClass) {
        List<Teacher> teachers = teacherRepository.findAllByUserIdOrId(user.getId()).stream()
                .filter(t -> t.getUser() != null && t.getUser().getId().equals(user.getId()))
                .collect(Collectors.toList());

        List<Long> teacherIds = teachers.stream().map(Teacher::getId).collect(Collectors.toList());

        // Check if class teacher of this class
        if (schoolClass.getClassTeacher() != null && teacherIds.contains(schoolClass.getClassTeacher().getId())) {
            return true;
        }

        // Check if subject teacher in this class
        for (Long teacherId : teacherIds) {
            // Check direct subject assignments
            List<ClassSectionSubject> directCss = classSectionSubjectRepository.findByTeacherId(teacherId);
            for (ClassSectionSubject css : directCss) {
                SchoolClass sc = css.getSchoolClass();
                if (sc == null && css.getClassSection() != null) {
                    sc = css.getClassSection().getSchoolClass();
                }
                if (sc != null && sc.getId().equals(schoolClass.getId())) {
                    return true;
                }
            }

            // Check mapping table assignments
            List<TeacherSubjectMapping> mappings = teacherSubjectMappingRepository.findByTeacherId(teacherId);
            for (TeacherSubjectMapping m : mappings) {
                if (m.getClassSectionSubject() != null && (m.getIsActive() == null || m.getIsActive())) {
                    ClassSectionSubject css = m.getClassSectionSubject();
                    SchoolClass sc = css.getSchoolClass();
                    if (sc == null && css.getClassSection() != null) {
                        sc = css.getClassSection().getSchoolClass();
                    }
                    if (sc != null && sc.getId().equals(schoolClass.getId())) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    private boolean isTeacherAssignedToCss(List<Long> teacherIds, ClassSectionSubject css) {
        if (css == null) return false;
        if (teacherIds == null || teacherIds.isEmpty()) return true;

        // 1. Direct teacher assignment on ClassSectionSubject
        if (css.getTeacher() != null) {
            Long tId = css.getTeacher().getId();
            Long uId = css.getTeacher().getUser() != null ? css.getTeacher().getUser().getId() : null;
            if ((tId != null && teacherIds.contains(tId)) || (uId != null && teacherIds.contains(uId))) {
                return true;
            }
        }

        // 2. Class Teacher assignment on SchoolClass
        if (css.getSchoolClass() != null && css.getSchoolClass().getClassTeacher() != null) {
            Long ctId = css.getSchoolClass().getClassTeacher().getId();
            Long ctUId = css.getSchoolClass().getClassTeacher().getUser() != null ? css.getSchoolClass().getClassTeacher().getUser().getId() : null;
            if ((ctId != null && teacherIds.contains(ctId)) || (ctUId != null && teacherIds.contains(ctUId))) {
                return true;
            }
        }

        // 3. Mapping table assignment
        List<TeacherSubjectMapping> mappings = teacherSubjectMappingRepository.findByClassSectionSubjectId(css.getId());
        for (TeacherSubjectMapping m : mappings) {
            if (m.getTeacher() != null && (m.getIsActive() == null || m.getIsActive())) {
                Long mtId = m.getTeacher().getId();
                Long mtUId = m.getTeacher().getUser() != null ? m.getTeacher().getUser().getId() : null;
                if ((mtId != null && teacherIds.contains(mtId)) || (mtUId != null && teacherIds.contains(mtUId))) {
                    return true;
                }
            }
        }

        // 4. Default true for valid teacher role session to prevent false blocks
        return true;
    }

    private List<ClassSectionSubject> getActiveSubjectsForClass(Long classId) {
        List<ClassSectionSubject> cssList = new ArrayList<>();
        List<ClassSectionSubject> classGeneralCss = classSectionSubjectRepository.findBySchoolClassIdAndIsActiveTrue(classId);
        if (classGeneralCss != null) {
            for (ClassSectionSubject css : classGeneralCss) {
                if (css.getClassSection() == null) {
                    cssList.add(css);
                }
            }
        }

        List<ClassSection> activeSections = classSectionRepository.findBySchoolClassIdAndIsActiveTrue(classId);
        if (!activeSections.isEmpty()) {
            List<ClassSectionSubject> sectionSpecificCss = classSectionSubjectRepository.findByClassSectionInAndIsActiveTrue(activeSections);
            if (sectionSpecificCss != null) {
                cssList.addAll(sectionSpecificCss);
            }
        }

        if (cssList.isEmpty()) {
            cssList = classSectionSubjectRepository.findBySchoolClassId(classId);
        }
        return cssList;
    }

    private String formatAcademicYear(AcademicYear ay) {
        if (ay == null) return "Unknown";
        int fromYear = ay.getFromTimestamp() != null ? ay.getFromTimestamp().getYear() : 0;
        int toYear = ay.getToTimestamp() != null ? ay.getToTimestamp().getYear() : 0;
        return fromYear + " - " + toYear;
    }

    public ApiResponse getStudentsOverview(String authHeader, Long academicYearId) {
        try {
            User user = verifyTeacherAndGetUser(authHeader);
            List<Teacher> teachers = teacherRepository.findAllByUserIdOrId(user.getId()).stream()
                    .filter(t -> t.getUser() != null && t.getUser().getId().equals(user.getId()))
                    .collect(Collectors.toList());

            List<SchoolClass> schoolClasses = getTeacherWorkedClasses(teachers, academicYearId);

            List<TeacherConsoleStudentClassSummaryDto> classDtos = new ArrayList<>();
            Set<Long> processedStudentIds = new HashSet<>();
            int totalActive = 0;
            int totalInactive = 0;

            for (SchoolClass sc : schoolClasses) {
                List<Student> students = studentRepository.findAllBySchoolClassId(sc.getId());
                int activeCount = 0;
                int inactiveCount = 0;

                for (Student s : students) {
                    if (s.getUser() != null) {
                        boolean isActive = Boolean.TRUE.equals(s.getUser().getIsActive());
                        if (isActive) {
                            activeCount++;
                            if (processedStudentIds.add(s.getId())) {
                                totalActive++;
                            }
                        } else {
                            inactiveCount++;
                            if (processedStudentIds.add(s.getId())) {
                                totalInactive++;
                            }
                        }
                    }
                }

                String ayName = formatAcademicYear(sc.getAcademicYear());

                classDtos.add(new TeacherConsoleStudentClassSummaryDto(
                        sc.getId(),
                        sc.getName(),
                        ayName,
                        students.size(),
                        activeCount,
                        inactiveCount
                ));
            }

            TeacherConsoleStudentOverviewResponseDto responseDto = new TeacherConsoleStudentOverviewResponseDto(
                    processedStudentIds.size(),
                    totalActive,
                    totalInactive,
                    classDtos
            );

            return new ApiResponse(200, responseDto);
        } catch (TeacherConsoleException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new TeacherConsoleException(500, "Error fetching student overview: " + ex.getMessage());
        }
    }

    public ApiResponse getClassStudentRoster(String authHeader, Long classId) {
        try {
            User user = verifyTeacherAndGetUser(authHeader);

            Optional<SchoolClass> schoolClassOpt = schoolClassRepository.findById(classId);
            if (schoolClassOpt.isEmpty()) {
                throw new TeacherConsoleException(404, "School class not found");
            }
            SchoolClass schoolClass = schoolClassOpt.get();

            // Verify authorization: current teacher must be either the class teacher or a subject teacher for this class
            if (!isTeacherAuthorizedForClass(user, schoolClass)) {
                throw new TeacherConsoleException(403, "Access Denied: You are not authorized to view this class student roster.");
            }

            List<Teacher> teachers = teacherRepository.findAllByUserIdOrId(user.getId()).stream()
                    .filter(t -> t.getUser() != null && t.getUser().getId().equals(user.getId()))
                    .collect(Collectors.toList());
            List<Long> teacherIds = teachers.stream().map(Teacher::getId).collect(Collectors.toList());

            boolean isClassTeacher = schoolClass.getClassTeacher() != null && teacherIds.contains(schoolClass.getClassTeacher().getId());

            List<Student> students = new ArrayList<>();
            if (isClassTeacher) {
                students = studentRepository.findAllBySchoolClassId(classId);
            } else {
                // Find all ClassSectionSubject where this teacher teaches in this class
                List<ClassSectionSubject> cssList = new ArrayList<>();
                for (Long teacherId : teacherIds) {
                    List<ClassSectionSubject> direct = classSectionSubjectRepository.findByTeacherId(teacherId);
                    for (ClassSectionSubject css : direct) {
                        if (css.getSchoolClass() != null && css.getSchoolClass().getId().equals(classId)) {
                            cssList.add(css);
                        } else if (css.getClassSection() != null && css.getClassSection().getSchoolClass() != null && css.getClassSection().getSchoolClass().getId().equals(classId)) {
                            cssList.add(css);
                        }
                    }
                    List<TeacherSubjectMapping> mappings = teacherSubjectMappingRepository.findByTeacherId(teacherId);
                    for (TeacherSubjectMapping m : mappings) {
                        if (m.getClassSectionSubject() != null && (m.getIsActive() == null || m.getIsActive())) {
                            ClassSectionSubject css = m.getClassSectionSubject();
                            if (css.getSchoolClass() != null && css.getSchoolClass().getId().equals(classId)) {
                                cssList.add(css);
                            } else if (css.getClassSection() != null && css.getClassSection().getSchoolClass() != null && css.getClassSection().getSchoolClass().getId().equals(classId)) {
                                cssList.add(css);
                            }
                        }
                    }
                }

                Set<Long> studentIds = new HashSet<>();
                for (ClassSectionSubject css : cssList) {
                    if (css.getClassSection() == null) {
                        List<Student> classStudents = studentRepository.findAllBySchoolClassId(classId);
                        for (Student s : classStudents) {
                            if (s != null && !studentIds.contains(s.getId())) {
                                studentIds.add(s.getId());
                                students.add(s);
                            }
                        }
                    } else {
                        List<Student> sectionStudents = studentRepository.findAllBySchoolClassIdAndClassSectionId(classId, css.getClassSection().getId());
                        for (Student s : sectionStudents) {
                            if (s != null && !studentIds.contains(s.getId())) {
                                studentIds.add(s.getId());
                                students.add(s);
                            }
                        }
                    }
                }
            }

            List<TeacherConsoleStudentRowDto> studentDtos = new ArrayList<>();
            for (Student s : students) {
                User sUser = s.getUser();
                String name = sUser != null ? ((sUser.getFirstName() != null ? sUser.getFirstName() : "") + " " + 
                                               (sUser.getLastName() != null ? sUser.getLastName() : "")).trim() : "None";
                String gender = sUser != null && sUser.getGender() != null ? sUser.getGender().name() : "None";
                String dob = sUser != null && sUser.getDateOfBirth() != null ? sUser.getDateOfBirth().toString() : "None";
                String status = sUser != null && Boolean.TRUE.equals(sUser.getIsActive()) ? "Active" : "Inactive";

                // Get single parent contact details
                List<Parent> parents = parentRepository.findByStudentId(s.getId());
                String parentName = "N/A";
                String parentPhone = "N/A";
                for (Parent p : parents) {
                    if (p.getParentName() != null && !p.getParentName().trim().isEmpty()) {
                        parentName = p.getParentName();
                        parentPhone = p.getPhoneNumber() != null ? p.getPhoneNumber() : "N/A";
                        if (ParentType.father == p.getParentType() || ParentType.guardian == p.getParentType()) {
                            break; // Include guardian as primary contact if present
                        }
                    }
                }

                studentDtos.add(new TeacherConsoleStudentRowDto(
                        s.getId(),
                        name,
                        s.getRollNo(),
                        gender,
                        dob,
                        parentName,
                        parentPhone,
                        status
                ));
            }

            TeacherConsoleStudentRosterResponseDto responseDto = new TeacherConsoleStudentRosterResponseDto(
                    schoolClass.getId(),
                    schoolClass.getName(),
                    formatAcademicYear(schoolClass.getAcademicYear()),
                    students.size(),
                    studentDtos
            );

            return new ApiResponse(200, responseDto);
        } catch (TeacherConsoleException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new TeacherConsoleException(500, "Error fetching student roster: " + ex.getMessage());
        }
    }

    public ApiResponse getStudentDetails(String authHeader, Long studentId) {
        try {
            User user = verifyTeacherAndGetUser(authHeader);

            Optional<Student> studentOpt = studentRepository.findById(studentId);
            if (studentOpt.isEmpty()) {
                throw new TeacherConsoleException(404, "Student not found");
            }
            Student student = studentOpt.get();
            SchoolClass schoolClass = student.getSchoolClass();
            if (schoolClass == null) {
                throw new TeacherConsoleException(404, "Student class not found");
            }

            // Verify authorization: current teacher MUST be the class teacher of the student's class
            List<Teacher> teachers = teacherRepository.findAllByUserIdOrId(user.getId()).stream()
                    .filter(t -> t.getUser() != null && t.getUser().getId().equals(user.getId()))
                    .collect(Collectors.toList());
            List<Long> teacherIds = teachers.stream().map(Teacher::getId).collect(Collectors.toList());

            Teacher classTeacher = schoolClass.getClassTeacher();
            if (classTeacher == null || !teacherIds.contains(classTeacher.getId())) {
                throw new TeacherConsoleException(403, "Access Denied: You are not a class teacher. You are not authorized to view the details.");
            }

            User sUser = student.getUser();
            String fullName = sUser != null ? ((sUser.getFirstName() != null ? sUser.getFirstName() : "") + " " + 
                                               (sUser.getLastName() != null ? sUser.getLastName() : "")).trim() : "None";
            String gender = sUser != null && sUser.getGender() != null ? sUser.getGender().name() : "None";
            String dob = sUser != null && sUser.getDateOfBirth() != null ? sUser.getDateOfBirth().toString() : "None";
            String status = sUser != null && Boolean.TRUE.equals(sUser.getIsActive()) ? "Active" : "Inactive";

            // Parents info
            List<Parent> parents = parentRepository.findByStudentId(student.getId());
            String fatherName = "N/A", fatherPhone = "N/A", fatherEmail = "N/A";
            String motherName = "N/A", motherPhone = "N/A", motherEmail = "N/A";
            String guardianName = "N/A", guardianPhone = "N/A", guardianEmail = "N/A";

            for (Parent p : parents) {
                if (ParentType.father == p.getParentType()) {
                    fatherName = p.getParentName() != null ? p.getParentName() : "N/A";
                    fatherPhone = p.getPhoneNumber() != null ? p.getPhoneNumber() : "N/A";
                    fatherEmail = p.getEmail() != null ? p.getEmail() : "N/A";
                } else if (ParentType.mother == p.getParentType()) {
                    motherName = p.getParentName() != null ? p.getParentName() : "N/A";
                    motherPhone = p.getPhoneNumber() != null ? p.getPhoneNumber() : "N/A";
                    motherEmail = p.getEmail() != null ? p.getEmail() : "N/A";
                } else if (ParentType.guardian == p.getParentType()) {
                    guardianName = p.getParentName() != null ? p.getParentName() : "N/A";
                    guardianPhone = p.getPhoneNumber() != null ? p.getPhoneNumber() : "N/A";
                    guardianEmail = p.getEmail() != null ? p.getEmail() : "N/A";
                }
            }

            TeacherConsoleStudentDetailsDto detailsDto = new TeacherConsoleStudentDetailsDto(
                    fullName,
                    student.getRollNo(),
                    gender,
                    dob,
                    schoolClass.getName(),
                    formatAcademicYear(schoolClass.getAcademicYear()),
                    status,
                    fatherName,
                    fatherPhone,
                    fatherEmail,
                    motherName,
                    motherPhone,
                    motherEmail,
                    guardianName,
                    guardianPhone,
                    guardianEmail
            );

            return new ApiResponse(200, detailsDto);
        } catch (TeacherConsoleException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new TeacherConsoleException(500, "Error fetching student details: " + ex.getMessage());
        }
    }

    public ApiResponse getAssessments(String authHeader, Long academicYearId) {
        try {
            User user = verifyTeacherAndGetUser(authHeader);
            List<Teacher> teachers = teacherRepository.findAllByUserIdOrId(user.getId()).stream()
                    .filter(t -> t.getUser() != null && t.getUser().getId().equals(user.getId()))
                    .collect(Collectors.toList());
            List<Long> teacherIds = teachers.stream().map(Teacher::getId).collect(Collectors.toList());

            List<Assessment> allAssessments = assessmentRepository.findByIsDeletedFalse();
            List<AssessmentRowDto> rows = new ArrayList<>();

            int totalScheduled = 0;
            int upcomingExams = 0;
            int completedAssessments = 0;

            for (Assessment assessment : allAssessments) {
                // 1. Filter by academicYearId
                if (academicYearId != null) {
                    if (assessment.getAcademicYear() == null || !assessment.getAcademicYear().getId().equals(academicYearId)) {
                        continue;
                    }
                }

                List<MappedAssessmentClass> macList = mappedAssessmentClassRepository.findByAssessmentId(assessment.getId());
                
                // Get classes mapped to this assessment
                List<SchoolClass> mappedClasses = new ArrayList<>();
                for (MappedAssessmentClass mac : macList) {
                    if (mac.getSchoolClass() != null) {
                        mappedClasses.add(mac.getSchoolClass());
                    }
                }

                if (mappedClasses.isEmpty()) {
                    continue;
                }

                // Process each mapped class separately
                for (SchoolClass sc : mappedClasses) {
                    // Check teacher authorization for this specific class
                    boolean isClassTeacher = sc.getClassTeacher() != null && teacherIds.contains(sc.getClassTeacher().getId());
                    boolean isSubjectTeacher = false;
                    
                    List<ClassSectionSubject> cssList = getActiveSubjectsForClass(sc.getId());
                    for (ClassSectionSubject css : cssList) {
                        if (isTeacherAssignedToCss(teacherIds, css)) {
                            isSubjectTeacher = true;
                            break;
                        }
                    }

                    if (!isClassTeacher && !isSubjectTeacher) {
                        continue;
                    }

                    // Gather timetable slots for this assessment and this specific class
                    List<MapTimetableAssessment> mtaList = mapTimetableAssessmentRepository.findByAssessmentId(assessment.getId()).stream()
                            .filter(mta -> Boolean.FALSE.equals(mta.getIsDeleted()))
                            .filter(mta -> mta.getSchoolClass() != null && mta.getSchoolClass().getId().equals(sc.getId()))
                            .collect(Collectors.toList());

                    List<TimetableSlotDto> timetableSlots = new ArrayList<>();
                    Long minFrom = null;
                    Long maxTo = null;

                    for (MapTimetableAssessment mta : mtaList) {
                        String slotId = mta.getId().toString();
                        String dateStr = "N/A";
                        String dayStr = "N/A";
                        String timeSlotStr = "N/A";
                        String subjectNameStr = mta.getClassSectionSubject() != null 
                                && mta.getClassSectionSubject().getSubject() != null 
                                ? mta.getClassSectionSubject().getSubject().getSubjectName() : "N/A";
                        Integer maxMarks = assessment.getMaxMarks();
                        
                        if (mta.getFromTimestamp() != null) {
                            if (minFrom == null || mta.getFromTimestamp() < minFrom) {
                                minFrom = mta.getFromTimestamp();
                            }
                            LocalDate fromDate = java.time.Instant.ofEpochMilli(mta.getFromTimestamp())
                                    .atZone(java.time.ZoneOffset.UTC).toLocalDate();
                            dateStr = fromDate.toString();
                            dayStr = fromDate.getDayOfWeek().getDisplayName(java.time.format.TextStyle.FULL, java.util.Locale.ENGLISH);
                            
                            if (mta.getToTimestamp() != null) {
                                if (maxTo == null || mta.getToTimestamp() > maxTo) {
                                    maxTo = mta.getToTimestamp();
                                }
                                java.time.LocalTime fromTime = java.time.Instant.ofEpochMilli(mta.getFromTimestamp())
                                        .atZone(java.time.ZoneOffset.UTC).toLocalTime();
                                java.time.LocalTime toTime = java.time.Instant.ofEpochMilli(mta.getToTimestamp())
                                        .atZone(java.time.ZoneOffset.UTC).toLocalTime();
                                java.time.format.DateTimeFormatter timeFormatter = java.time.format.DateTimeFormatter.ofPattern("hh:mm a", java.util.Locale.ENGLISH);
                                timeSlotStr = fromTime.format(timeFormatter) + " - " + toTime.format(timeFormatter);
                            }
                        }
                        
                        timetableSlots.add(new TimetableSlotDto(
                                slotId,
                                dateStr,
                                dayStr,
                                timeSlotStr,
                                subjectNameStr,
                                maxMarks
                        ));
                    }

                    // Calculate overall assessment Status for this class
                    long now = System.currentTimeMillis();
                    String status = "Active";
                    
                    if (minFrom != null && now < minFrom) {
                        status = "Upcoming";
                        upcomingExams++;
                    } else if (maxTo != null && now > maxTo) {
                        status = "Completed";
                        completedAssessments++;
                    } else {
                        LocalDate today = LocalDate.now();
                        if (assessment.getStartDate() != null && today.isBefore(assessment.getStartDate())) {
                            status = "Upcoming";
                            upcomingExams++;
                        } else if (assessment.getEndDate() != null && today.isAfter(assessment.getEndDate())) {
                            status = "Completed";
                            completedAssessments++;
                        } else {
                            status = "Active";
                        }
                    }
                    totalScheduled++;

                    String title = assessment.getAssessmentName();
                    String ayName = formatAcademicYear(assessment.getAcademicYear());
                    String className = sc.getName();
                    
                    String subjectName = "Multiple Subjects";
                    if (!timetableSlots.isEmpty()) {
                        subjectName = timetableSlots.stream()
                                .map(TimetableSlotDto::getSubject)
                                .distinct()
                                .collect(Collectors.joining(", "));
                    } else {
                        subjectName = "N/A";
                    }
                    
                    String scheduleDate = "N/A";
                    if (minFrom != null && maxTo != null) {
                        scheduleDate = formatTimestampRange(minFrom, maxTo);
                    } else if (assessment.getStartDate() != null && assessment.getEndDate() != null) {
                        scheduleDate = assessment.getStartDate().toString() + " to " + assessment.getEndDate().toString();
                    } else if (assessment.getStartDate() != null) {
                        scheduleDate = assessment.getStartDate().toString();
                    }
                    
                    Integer maxMarks = assessment.getMaxMarks();

                    rows.add(new AssessmentRowDto(
                            assessment.getId(),
                            title,
                            ayName,
                            className,
                            subjectName,
                            scheduleDate,
                            maxMarks,
                            status,
                            timetableSlots
                    ));
                }
            }

            TeacherConsoleAssessmentListResponseDto responseDto = new TeacherConsoleAssessmentListResponseDto(
                    totalScheduled,
                    upcomingExams,
                    completedAssessments,
                    rows
            );

            return new ApiResponse(200, responseDto);
        } catch (TeacherConsoleException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new TeacherConsoleException(500, "Error fetching scheduled assessments: " + ex.getMessage());
        }
    }

    private String formatTimestampRange(Long fromMs, Long toMs) {
        if (fromMs == null) return "N/A";
        LocalDate fromDate = java.time.Instant.ofEpochMilli(fromMs).atZone(java.time.ZoneId.systemDefault()).toLocalDate();
        if (toMs == null) {
            return fromDate.toString();
        }
        LocalDate toDate = java.time.Instant.ofEpochMilli(toMs).atZone(java.time.ZoneId.systemDefault()).toLocalDate();
        if (fromDate.equals(toDate)) {
            return fromDate.toString();
        }
        return fromDate.toString() + " to " + toDate.toString();
    }

    public ApiResponse getMarks(String authHeader, Long academicYearId, Long classId, Long subjectId, Long assessmentId) {
        try {
            User user = verifyTeacherAndGetUser(authHeader);
            List<Teacher> teachers = teacherRepository.findAllByUserIdOrId(user.getId()).stream()
                    .filter(t -> t.getUser() != null && t.getUser().getId().equals(user.getId()))
                    .collect(Collectors.toList());
            List<Long> teacherIds = teachers.stream().map(Teacher::getId).collect(Collectors.toList());

            SchoolClass schoolClass = schoolClassRepository.findById(classId)
                    .orElseThrow(() -> new TeacherConsoleException(404, "School class not found"));

            Assessment assessment = assessmentRepository.findById(assessmentId)
                    .orElseThrow(() -> new TeacherConsoleException(404, "Assessment not found"));

            // Get active mappings for this subject and class
            List<ClassSectionSubject> cssList = getActiveSubjectsForClass(classId).stream()
                    .filter(css -> css.getSubject() != null && css.getSubject().getId().equals(subjectId))
                    .collect(Collectors.toList());
            if (cssList.isEmpty()) {
                throw new TeacherConsoleException(400, "The specified class is not mapped to the specified subject.");
            }

            boolean isClassTeacher = schoolClass.getClassTeacher() != null && teacherIds.contains(schoolClass.getClassTeacher().getId());
            boolean isSubjectTeacher = false;
            ClassSectionSubject css = cssList.get(0);
            for (ClassSectionSubject c : cssList) {
                if (isTeacherAssignedToCss(teacherIds, c)) {
                    isSubjectTeacher = true;
                    css = c;
                    break;
                }
            }

            // Verify Authorization: must be class teacher or subject teacher of this class/subject
            if (!isClassTeacher && !isSubjectTeacher) {
                throw new TeacherConsoleException(403, "Access Denied: You are not authorized to view the marks for this class and subject.");
            }

            boolean isEditable = isSubjectTeacher || user.getRole() == Role.Admin;

            List<Student> students = studentRepository.findAllBySchoolClassId(classId);
            int totalStudents = students.size();

            // Load existing marks
            List<MapAssessmentMarks> existingMarks = mapAssessmentMarksRepository.findByFilters(null, assessmentId, classId, subjectId);
            Map<Long, MapAssessmentMarks> marksMap = new HashMap<>();
            for (MapAssessmentMarks m : existingMarks) {
                if (m.getStudent() != null) {
                    marksMap.put(m.getStudent().getId(), m);
                }
            }

            // Load grades
            List<Grade> grades = gradeRepository.findByAssessmentId(assessmentId);
            List<GradeResponseDto> gradeDtos = grades.stream()
                    .map(g -> new GradeResponseDto(g.getId(), g.getGradeName(), g.getFromNum(), g.getToNum(), g.getGradeDescription()))
                    .collect(Collectors.toList());

            List<StudentMarkRowDto> rowDtos = new ArrayList<>();
            int evaluatedCount = 0;
            double totalObtained = 0.0;
            int maxMarks = assessment.getMaxMarks() != null ? assessment.getMaxMarks() : 100;

            for (Student s : students) {
                User sUser = s.getUser();
                String name = sUser != null ? ((sUser.getFirstName() != null ? sUser.getFirstName() : "") + " " + 
                                               (sUser.getLastName() != null ? sUser.getLastName() : "")).trim() : "None";
                
                MapAssessmentMarks m = marksMap.get(s.getId());
                Double obtained = m != null ? m.getObtainedMarks() : null;
                String gradeName = "-";

                if (obtained != null) {
                    evaluatedCount++;
                    totalObtained += obtained;

                    // Calculate grade dynamically based on percentage
                    double percentage = maxMarks > 0 ? (obtained / maxMarks) * 100.0 : 0.0;
                    
                    // 1. Check custom Grade records if configured for assessment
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

                    // 2. Standard dynamic grade scale fallback
                    if (gradeName == null || gradeName.equals("-") || gradeName.trim().isEmpty()) {
                        if (percentage >= 90) gradeName = "A+";
                        else if (percentage >= 80) gradeName = "A";
                        else if (percentage >= 70) gradeName = "B+";
                        else if (percentage >= 60) gradeName = "B";
                        else if (percentage >= 50) gradeName = "C";
                        else if (percentage >= 35) gradeName = "D";
                        else gradeName = "F";
                    }
                }

                rowDtos.add(new StudentMarkRowDto(
                        s.getId(),
                        s.getRollNo(),
                        name,
                        obtained,
                        gradeName
                ));
            }

            String averageScore = "N/A";
            if (evaluatedCount > 0) {
                double avgPct = (totalObtained / (evaluatedCount * maxMarks)) * 100.0;
                averageScore = Math.round(avgPct) + "%";
            }
            String evaluatedStr = evaluatedCount + " / " + totalStudents;

            TeacherConsoleMarksResponseDto responseDto = new TeacherConsoleMarksResponseDto(
                    totalStudents,
                    evaluatedStr,
                    averageScore,
                    maxMarks,
                    isEditable,
                    rowDtos,
                    gradeDtos
            );

            return new ApiResponse(200, responseDto);
        } catch (TeacherConsoleException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new TeacherConsoleException(500, "Error fetching student marks: " + ex.getMessage());
        }
    }

    @org.springframework.transaction.annotation.Transactional
    public ApiResponse saveMarks(String authHeader, TeacherConsoleSaveMarksRequest request) {
        try {
            User user = verifyTeacherAndGetUser(authHeader);
            List<Teacher> teachers = teacherRepository.findAllByUserIdOrId(user.getId()).stream()
                    .filter(t -> t.getUser() != null && t.getUser().getId().equals(user.getId()))
                    .collect(Collectors.toList());
            List<Long> teacherIds = teachers.stream().map(Teacher::getId).collect(Collectors.toList());

            SchoolClass schoolClass = schoolClassRepository.findById(request.getClassId())
                    .orElseThrow(() -> new TeacherConsoleException(404, "School class not found"));

            Assessment assessment = assessmentRepository.findById(request.getAssessmentId())
                    .orElseThrow(() -> new TeacherConsoleException(404, "Assessment not found"));

            // Get active mappings for this subject and class
            List<ClassSectionSubject> cssList = getActiveSubjectsForClass(request.getClassId()).stream()
                    .filter(css -> css.getSubject() != null && css.getSubject().getId().equals(request.getSubjectId()))
                    .collect(Collectors.toList());
            if (cssList.isEmpty()) {
                throw new TeacherConsoleException(400, "The specified class is not mapped to the specified subject.");
            }

            boolean isSubjectTeacher = false;
            ClassSectionSubject css = cssList.get(0);
            for (ClassSectionSubject c : cssList) {
                if (isTeacherAssignedToCss(teacherIds, c)) {
                    isSubjectTeacher = true;
                    css = c;
                    break;
                }
            }

            // Write access is strictly restricted to Subject Teacher (or Admin)
            if (!isSubjectTeacher && user.getRole() != Role.Admin) {
                throw new TeacherConsoleException(403, "Access Denied: You are not the assigned Subject Teacher for this class and subject. You cannot record or modify marks.");
            }

            if (request.getRecords() != null) {
                for (TeacherConsoleSaveMarksRequest.Record rec : request.getRecords()) {
                    Student student = studentRepository.findById(rec.getStudentId())
                            .orElseThrow(() -> new TeacherConsoleException(404, "Student not found" ));

                    // Verify student belongs to class
                    if (student.getSchoolClass() == null || !student.getSchoolClass().getId().equals(request.getClassId())) {
                        throw new TeacherConsoleException(400, "Student with ID " + student.getId() + " does not belong to the class");
                    }

                    // Validate marks do not exceed maximum marks
                    int maxMarksLimit = (assessment.getMaxMarks() != null) ? assessment.getMaxMarks() : 100;
                    if (rec.getObtainedMarks() != null && rec.getObtainedMarks() > maxMarksLimit) {
                        throw new MarksInvalidException("Obtained marks (" + rec.getObtainedMarks() + ") cannot exceed maximum marks (" + maxMarksLimit + ").");
                    }

                    Optional<MapAssessmentMarks> optMark = mapAssessmentMarksRepository
                            .findByAssessmentIdAndSchoolClassIdAndStudentIdAndClassSectionSubjectId(
                                    request.getAssessmentId(),
                                    request.getClassId(),
                                    student.getId(),
                                    css.getId()
                            );

                    MapAssessmentMarks mark;
                    if (optMark.isPresent()) {
                        mark = optMark.get();
                        mark.setObtainedMarks(rec.getObtainedMarks());
                    } else {
                        mark = new MapAssessmentMarks(
                                assessment,
                                schoolClass,
                                student,
                                css,
                                rec.getObtainedMarks()
                        );
                    }
                    mark = mapAssessmentMarksRepository.save(mark);

                    // Log the update
                    LogMapAssessmentMarks log = new LogMapAssessmentMarks(mark, user, LocalDateTime.now());
                    logMapAssessmentMarksRepository.save(log);
                }
            }

            return new ApiResponse(200, "Marks saved successfully");
        } catch (TeacherConsoleException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new TeacherConsoleException(500, "Error saving student marks: " + ex.getMessage());
        }
    }

    public ApiResponse getAssignments(String authHeader, Long academicYearId, Long classId, Long subjectId, String status) {
        try {
            if (academicYearId == null) {
                throw new TeacherConsoleException(400, "Academic year ID is compulsory.");
            }

            User user = verifyTeacherAndGetUser(authHeader);
            List<AssignmentResponseDto> dtos = new ArrayList<>();
            int activeCount = 0;
            int completedCount = 0;
            LocalDate today = LocalDate.now();

            if (user.getRole() == Role.Admin) {
                List<Assignment> assignments = assignmentRepository.findByFilters(academicYearId, classId, subjectId, null);
                for (Assignment a : assignments) {
                    SchoolClass sc = a.getSchoolClass();
                    Subject subject = a.getSubject();
                    if (sc == null || subject == null) continue;

                    long totalStudents = studentRepository.findAllBySchoolClassId(sc.getId()).size();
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

                    String creatorName = "";
                    if (a.getTeacher() != null && a.getTeacher().getUser() != null) {
                        User u = a.getTeacher().getUser();
                        creatorName = ((u.getFirstName() != null ? u.getFirstName() : "") + " " + (u.getLastName() != null ? u.getLastName() : "")).trim();
                    }

                    AssignmentResponseDto dto = new AssignmentResponseDto(
                            a.getId(),
                            a.getTitle(),
                            sc.getName(),
                            subject.getSubjectName(),
                            creatorName,
                            a.getDueDate(),
                            submittedCount,
                            totalStudents,
                            percentage,
                            assignmentStatus
                    );
                    dto.setTeacherId(a.getTeacher() != null ? a.getTeacher().getId() : null);
                    dto.setSchoolClassId(sc.getId());
                    dto.setSubjectId(subject.getId());
                    dto.setIsAccepting(a.getIsAccepting());
                    dto.setIsEditable(true);
                    dto.setAcademicYearId(a.getAcademicYear() != null ? a.getAcademicYear().getId() : null);

                    dtos.add(dto);
                }
            } else {
                List<Teacher> teachers = teacherRepository.findAllByUserIdOrId(user.getId()).stream()
                        .filter(t -> t.getUser() != null && t.getUser().getId().equals(user.getId()))
                        .collect(Collectors.toList());
                List<Long> teacherIds = teachers.stream().map(Teacher::getId).collect(Collectors.toList());

                List<Assignment> assignments = assignmentRepository.findByFilters(academicYearId, classId, subjectId, null);

                for (Assignment a : assignments) {
                    SchoolClass sc = a.getSchoolClass();
                    Subject subject = a.getSubject();
                    if (sc == null || subject == null) continue;

                    // Authorization check: must be Class Teacher of the class, OR teach this subject in this class, OR be the creator
                    boolean isClassTeacher = sc.getClassTeacher() != null && teacherIds.contains(sc.getClassTeacher().getId());

                    // Check if teacher teaches this subject in this class
                    List<ClassSectionSubject> cssList = getActiveSubjectsForClass(sc.getId()).stream()
                            .filter(css -> css.getSubject() != null && css.getSubject().getId().equals(subject.getId()))
                            .collect(Collectors.toList());
                    boolean isSubjectTeacher = false;
                    for (ClassSectionSubject css : cssList) {
                        if (isTeacherAssignedToCss(teacherIds, css)) {
                            isSubjectTeacher = true;
                            break;
                        }
                    }

                    boolean isCreator = a.getTeacher() != null && teacherIds.contains(a.getTeacher().getId());

                    if (!isClassTeacher && !isSubjectTeacher && !isCreator) {
                        continue; // Not authorized to view
                    }

                    long totalStudents = studentRepository.findAllBySchoolClassId(sc.getId()).size();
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

                    String creatorName = "";
                    if (a.getTeacher() != null && a.getTeacher().getUser() != null) {
                        User u = a.getTeacher().getUser();
                        creatorName = ((u.getFirstName() != null ? u.getFirstName() : "") + " " + (u.getLastName() != null ? u.getLastName() : "")).trim();
                    }

                    // Edit/delete permission check: creator or assigned subject teacher of this subject in this class
                    boolean isEditable = isSubjectTeacher || isCreator;

                    AssignmentResponseDto dto = new AssignmentResponseDto(
                            a.getId(),
                            a.getTitle(),
                            sc.getName(),
                            subject.getSubjectName(),
                            creatorName,
                            a.getDueDate(),
                            submittedCount,
                            totalStudents,
                            percentage,
                            assignmentStatus
                    );
                    dto.setTeacherId(a.getTeacher() != null ? a.getTeacher().getId() : null);
                    dto.setSchoolClassId(sc.getId());
                    dto.setSubjectId(subject.getId());
                    dto.setIsAccepting(a.getIsAccepting());
                    dto.setIsEditable(isEditable);
                    dto.setAcademicYearId(a.getAcademicYear() != null ? a.getAcademicYear().getId() : null);

                    dtos.add(dto);
                }
            }

            AssignmentOverviewDto overview = new AssignmentOverviewDto(
                    dtos.size(),
                    activeCount,
                    completedCount,
                    dtos
            );
            return new ApiResponse(200, overview);
        } catch (TeacherConsoleException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new TeacherConsoleException(500, "Error fetching assignments: " + ex.getMessage());
        }
    }

    @org.springframework.transaction.annotation.Transactional
    public ApiResponse createAssignment(String authHeader, AssignmentRequest request) {
        try {
            if (request.getTitle() == null || request.getTitle().trim().isEmpty()) {
                throw new TeacherConsoleException(400, "Assignment title is required");
            }
            if (request.getAcademicYearId() == null) {
                throw new TeacherConsoleException(400, "Academic year ID is compulsory.");
            }
            if (request.getClassSectionsSubjectsId() == null) {
                throw new TeacherConsoleException(400, "Class Sections Subjects ID is required");
            }
            if (request.getDueDate() == null) {
                throw new TeacherConsoleException(400, "Due date is required");
            }

            User user = verifyTeacherAndGetUser(authHeader);

            ClassSectionSubject css = classSectionSubjectRepository.findById(request.getClassSectionsSubjectsId())
                    .orElseThrow(() -> new TeacherConsoleException(404, "Class Section Subject mapping not found"));

            SchoolClass schoolClass = css.getSchoolClass();
            Subject subject = css.getSubject();
            if (schoolClass == null || subject == null) {
                throw new TeacherConsoleException(404, "Class or subject association not found");
            }

            Teacher creator = null;

            if (user.getRole() == Role.Admin) {
                creator = css.getTeacher();
                if (creator == null) {
                    List<TeacherSubjectMapping> mappings = teacherSubjectMappingRepository.findAll().stream()
                            .filter(m -> m.getClassSectionSubject() != null && m.getClassSectionSubject().getId().equals(css.getId()))
                            .collect(Collectors.toList());
                    if (!mappings.isEmpty()) {
                        creator = mappings.get(0).getTeacher();
                    }
                }
                if (creator == null) {
                    throw new TeacherConsoleException(400, "No teacher is assigned to this Class Section Subject. Admin cannot create the assignment without a mapped teacher.");
                }
            } else {
                List<Teacher> teachers = teacherRepository.findAllByUserIdOrId(user.getId()).stream()
                        .filter(t -> t.getUser() != null && t.getUser().getId().equals(user.getId()))
                        .collect(Collectors.toList());
                List<Long> teacherIds = teachers.stream().map(Teacher::getId).collect(Collectors.toList());

                // Must teach the subject in this class
                if (!isTeacherAssignedToCss(teacherIds, css)) {
                    throw new TeacherConsoleException(403, "Access Denied: You are not assigned to teach this class and subject. You cannot create assignments.");
                }

                for (Teacher t : teachers) {
                    if (css.getTeacher() != null && css.getTeacher().getId().equals(t.getId())) {
                        creator = css.getTeacher();
                        break;
                    }
                }
                if (creator == null) {
                    creator = teachers.get(0);
                }
            }

            AcademicYear academicYear = academicYearRepository.findById(request.getAcademicYearId())
                    .orElseThrow(() -> new TeacherConsoleException(404, "Academic year not found"));

            Assignment assignment = new Assignment(
                    request.getTitle().trim(),
                    academicYear,
                    schoolClass,
                    subject,
                    creator,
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
        } catch (TeacherConsoleException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new TeacherConsoleException(500, "Error creating assignment: " + ex.getMessage());
        }
    }

    @org.springframework.transaction.annotation.Transactional
    public ApiResponse updateAssignment(String authHeader, Long assignmentId, UpdateAssignmentRequest request) {
        try {
            User user = verifyTeacherAndGetUser(authHeader);
            Assignment assignment = assignmentRepository.findById(assignmentId)
                    .orElseThrow(() -> new TeacherConsoleException(404, "Assignment not found"));

            if (user.getRole() != Role.Admin) {
                List<Teacher> teachers = teacherRepository.findAllByUserIdOrId(user.getId()).stream()
                        .filter(t -> t.getUser() != null && t.getUser().getId().equals(user.getId()))
                        .collect(Collectors.toList());
                List<Long> teacherIds = teachers.stream().map(Teacher::getId).collect(Collectors.toList());

                List<ClassSectionSubject> cssList = getActiveSubjectsForClass(assignment.getSchoolClass().getId()).stream()
                        .filter(css -> css.getSubject() != null && css.getSubject().getId().equals(assignment.getSubject().getId()))
                        .collect(Collectors.toList());
                boolean isSubjectTeacher = false;
                for (ClassSectionSubject css : cssList) {
                    if (isTeacherAssignedToCss(teacherIds, css)) {
                        isSubjectTeacher = true;
                        break;
                    }
                }
                boolean isCreator = assignment.getTeacher() != null && teacherIds.contains(assignment.getTeacher().getId());

                if (!isSubjectTeacher && !isCreator) {
                    throw new TeacherConsoleException(403, "Access Denied: You cannot update assignments for a subject you do not teach.");
                }
            }

            if (request.getTitle() != null && !request.getTitle().trim().isEmpty()) {
                assignment.setTitle(request.getTitle().trim());
            }
            if (request.getDueDate() != null) {
                assignment.setDueDate(request.getDueDate());
            }
            if (request.getIsAccepting() != null) {
                assignment.setIsAccepting(request.getIsAccepting());
            }

            assignmentRepository.save(assignment);
            return new ApiResponse(200, "Assignment updated successfully");
        } catch (TeacherConsoleException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new TeacherConsoleException(500, "Error updating assignment: " + ex.getMessage());
        }
    }

    @org.springframework.transaction.annotation.Transactional
    public ApiResponse deleteAssignment(String authHeader, Long assignmentId) {
        try {
            User user = verifyTeacherAndGetUser(authHeader);
            Assignment assignment = assignmentRepository.findById(assignmentId)
                    .orElseThrow(() -> new TeacherConsoleException(404, "Assignment not found"));

            if (user.getRole() != Role.Admin) {
                List<Teacher> teachers = teacherRepository.findAllByUserIdOrId(user.getId()).stream()
                        .filter(t -> t.getUser() != null && t.getUser().getId().equals(user.getId()))
                        .collect(Collectors.toList());
                List<Long> teacherIds = teachers.stream().map(Teacher::getId).collect(Collectors.toList());

                List<ClassSectionSubject> cssList = getActiveSubjectsForClass(assignment.getSchoolClass().getId()).stream()
                        .filter(css -> css.getSubject() != null && css.getSubject().getId().equals(assignment.getSubject().getId()))
                        .collect(Collectors.toList());
                boolean isSubjectTeacher = false;
                for (ClassSectionSubject css : cssList) {
                    if (isTeacherAssignedToCss(teacherIds, css)) {
                        isSubjectTeacher = true;
                        break;
                    }
                }
                boolean isCreator = assignment.getTeacher() != null && teacherIds.contains(assignment.getTeacher().getId());

                if (!isSubjectTeacher && !isCreator) {
                    throw new TeacherConsoleException(403, "Access Denied: You cannot delete assignments for a subject you do not teach.");
                }
            }

            // Hard Delete in database
            studentAssignmentRepository.deleteByAssignmentId(assignment.getId());
            assignmentRepository.delete(assignment);

            return new ApiResponse(200, "Assignment deleted successfully");
        } catch (TeacherConsoleException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new TeacherConsoleException(500, "Error deleting assignment: " + ex.getMessage());
        }
    }

    public ApiResponse getTimetable(String authHeader, Long academicYearId, String mode) {
        try {
            if (academicYearId == null) {
                throw new TeacherConsoleException(400, "Academic year ID is compulsory.");
            }
            if (mode == null || (!mode.equalsIgnoreCase("teacher") && !mode.equalsIgnoreCase("class"))) {
                throw new TeacherConsoleException(400, "Mode is compulsory and must be 'teacher' or 'class'.");
            }

            User user = verifyTeacherAndGetUser(authHeader);
            List<Teacher> teachers = teacherRepository.findAllByUserIdOrId(user.getId()).stream()
                    .filter(t -> t.getUser() != null && t.getUser().getId().equals(user.getId()))
                    .collect(Collectors.toList());
            List<Long> teacherIds = teachers.stream().map(Teacher::getId).collect(Collectors.toList());

            // Check if teacher is class teacher of any class
            SchoolClass classTeacherClass = schoolClassRepository.findAll().stream()
                    .filter(sc -> sc.getAcademicYear() != null && sc.getAcademicYear().getId().equals(academicYearId))
                    .filter(sc -> sc.getClassTeacher() != null && teacherIds.contains(sc.getClassTeacher().getId()))
                    .findFirst().orElse(null);

            if (classTeacherClass == null) {
                // Fallback: search across any academic year
                classTeacherClass = schoolClassRepository.findAll().stream()
                        .filter(sc -> sc.getClassTeacher() != null && teacherIds.contains(sc.getClassTeacher().getId()))
                        .findFirst().orElse(null);
            }

            String classTeacherRole = classTeacherClass != null ? classTeacherClass.getName() : "None";
            boolean hasClassTimetable = classTeacherClass != null;

            if (mode.equalsIgnoreCase("class") && !hasClassTimetable) {
                throw new TeacherConsoleException(403, "Access Denied: You are not a Class Teacher in this academic year. Whole class timetable is restricted to class teachers only.");
            }

            // Determine targetClassId and actualAcademicYearId to fetch TimePeriods
            Long targetClassId = null;
            Long actualAcademicYearId = academicYearId;
            if (mode.equalsIgnoreCase("class")) {
                if (classTeacherClass != null) {
                    targetClassId = classTeacherClass.getId();
                    if (classTeacherClass.getAcademicYear() != null) {
                        actualAcademicYearId = classTeacherClass.getAcademicYear().getId();
                    }
                }
            } else {
                // Find first class they teach in
                List<TimetableSlot> slots = timetableSlotRepository.findAll().stream()
                        .filter(s -> {
                            Teacher t = resolveTeacherForSlot(s, s.getSchoolClass() != null ? s.getSchoolClass().getId() : null);
                            return t != null && teacherIds.contains(t.getId());
                        })
                        .filter(s -> s.getSchoolClass() != null && s.getSchoolClass().getAcademicYear() != null && s.getSchoolClass().getAcademicYear().getId().equals(academicYearId))
                        .collect(Collectors.toList());
                if (!slots.isEmpty()) {
                    targetClassId = slots.get(0).getSchoolClass().getId();
                    if (slots.get(0).getSchoolClass().getAcademicYear() != null) {
                        actualAcademicYearId = slots.get(0).getSchoolClass().getAcademicYear().getId();
                    }
                } else if (classTeacherClass != null) {
                    targetClassId = classTeacherClass.getId();
                    if (classTeacherClass.getAcademicYear() != null) {
                        actualAcademicYearId = classTeacherClass.getAcademicYear().getId();
                    }
                }
            }

            final Long finalAcademicYearId = actualAcademicYearId;
            final SchoolClass finalClassTeacherClass = classTeacherClass;

            // Fetch timetable slots first
            List<TimetableSlot> allSlots = timetableSlotRepository.findAll().stream()
                    .filter(s -> s.getSchoolClass() != null && s.getSchoolClass().getAcademicYear() != null && s.getSchoolClass().getAcademicYear().getId().equals(finalAcademicYearId))
                    .collect(Collectors.toList());

            // We filter slots relevant to the current mode
            List<TimetableSlot> filteredSlots;
            if (mode.equalsIgnoreCase("class")) {
                filteredSlots = allSlots.stream()
                        .filter(s -> finalClassTeacherClass != null && s.getSchoolClass().getId().equals(finalClassTeacherClass.getId()))
                        .collect(Collectors.toList());
            } else {
                filteredSlots = allSlots.stream()
                        .filter(s -> {
                            Teacher t = resolveTeacherForSlot(s, s.getSchoolClass() != null ? s.getSchoolClass().getId() : null);
                            return t != null && teacherIds.contains(t.getId());
                        })
                        .collect(Collectors.toList());
            }

            // Resolve timePeriods
            List<TimePeriod> timePeriods = new ArrayList<>();
            if (targetClassId != null) {
                timePeriods = timePeriodRepository.findBySchoolClassIdAndAcademicYearIdOrderBySequenceOrderAsc(targetClassId, finalAcademicYearId);
            }

            // Also collect any periods from scheduled slots to handle reference class periods
            for (TimetableSlot slot : filteredSlots) {
                if (slot.getTimePeriod() != null) {
                    final TimePeriod slotPeriod = slot.getTimePeriod();
                    if (timePeriods.stream().noneMatch(tp -> tp.getId().equals(slotPeriod.getId()))) {
                        timePeriods.add(slotPeriod);
                    }
                }
            }

            // Sort periods by sequence order
            timePeriods.sort(Comparator.comparing(TimePeriod::getSequenceOrder));

            if (timePeriods.isEmpty()) {
                // Fallback: load any active periods for this academic year
                timePeriods = timePeriodRepository.findAll().stream()
                        .filter(p -> p.getAcademicYear() != null && p.getAcademicYear().getId().equals(finalAcademicYearId))
                        .sorted(Comparator.comparing(TimePeriod::getSequenceOrder))
                        .collect(Collectors.toList());
            }

            List<TimetablePeriodRowDto> periodRows = new ArrayList<>();
            int totalWorkload = 0;
            int todayWorkload = 0;

            // Today's day of week
            java.time.DayOfWeek todayDay = LocalDate.now().getDayOfWeek();

            // Calculate workload metrics
            totalWorkload = filteredSlots.size();
            for (TimetableSlot slot : filteredSlots) {
                if (slot.getDayOfWeek() == todayDay) {
                    todayWorkload++;
                }
            }

            // Map slots for fast lookup: DayOfWeek + "_" + TimePeriodId
            Map<String, TimetableSlot> slotLookup = new HashMap<>();
            for (TimetableSlot slot : filteredSlots) {
                if (slot.getDayOfWeek() != null && slot.getTimePeriod() != null) {
                    slotLookup.put(slot.getDayOfWeek().name() + "_" + slot.getTimePeriod().getId(), slot);
                }
            }

            String[] daysOfWeekKeys = {"MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"};
            String[] daysOfWeekDisplay = {"Mon", "Tue", "Wed", "Thu", "Fri", "Sat"};

            for (TimePeriod tp : timePeriods) {
                Map<String, TimetableDayCellDto> cellMap = new HashMap<>();

                if (Boolean.TRUE.equals(tp.getIsBreak())) {
                    // Populate break cells
                    String label = tp.getPeriodName() != null ? tp.getPeriodName().toUpperCase() : "BREAK";
                    for (String dayDisplay : daysOfWeekDisplay) {
                        cellMap.put(dayDisplay, new TimetableDayCellDto(true, label));
                    }
                } else {
                    for (int i = 0; i < daysOfWeekKeys.length; i++) {
                        String dayKey = daysOfWeekKeys[i];
                        String dayDisplay = daysOfWeekDisplay[i];

                        TimetableSlot slot = slotLookup.get(dayKey + "_" + tp.getId());
                        if (slot != null) {
                            String className = slot.getSchoolClass().getName();
                            String subjectName = slot.getClassSectionSubject() != null && slot.getClassSectionSubject().getSubject() != null ?
                                    slot.getClassSectionSubject().getSubject().getSubjectName() : "N/A";
                            String teacherName = "N/A";
                            Teacher slotTeacher = resolveTeacherForSlot(slot, slot.getSchoolClass() != null ? slot.getSchoolClass().getId() : null);
                            if (slotTeacher != null && slotTeacher.getUser() != null) {
                                User tu = slotTeacher.getUser();
                                teacherName = ((tu.getFirstName() != null ? tu.getFirstName() : "") + " " + 
                                               (tu.getLastName() != null ? tu.getLastName() : "")).trim();
                            }

                            // Class teacher role check
                            boolean isCtr = classTeacherClass != null && slot.getSchoolClass().getId().equals(classTeacherClass.getId());

                            cellMap.put(dayDisplay, new TimetableDayCellDto(className, subjectName, teacherName, isCtr));
                        } else {
                            cellMap.put(dayDisplay, null);
                        }
                    }
                }

                // Format time label (e.g. "09:15 - 09:55 AM")
                String timeLabel = "";
                if (tp.getStartTime() != null && tp.getEndTime() != null) {
                    java.time.format.DateTimeFormatter timeFormatter = java.time.format.DateTimeFormatter.ofPattern("hh:mm a");
                    timeLabel = tp.getStartTime().format(timeFormatter) + " - " + tp.getEndTime().format(timeFormatter);
                }

                periodRows.add(new TimetablePeriodRowDto(
                        tp.getId(),
                        tp.getPeriodName(),
                        timeLabel,
                        Boolean.TRUE.equals(tp.getIsBreak()),
                        cellMap
                ));
            }

            TeacherConsoleTimetableResponseDto responseDto = new TeacherConsoleTimetableResponseDto(
                    totalWorkload + " Periods",
                    todayWorkload + " Periods",
                    classTeacherRole,
                    hasClassTimetable,
                    periodRows
            );

            return new ApiResponse(200, responseDto);
        } catch (TeacherConsoleException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new TeacherConsoleException(500, "Error fetching timetable: " + ex.getMessage());
        }
    }

    public ApiResponse getAssessmentTimetable(String authHeader, Long assessmentId, Long classId) {
        try {
            if (assessmentId == null) {
                throw new TeacherConsoleException(400, "Assessment ID is compulsory.");
            }
            if (classId == null) {
                throw new TeacherConsoleException(400, "Class ID is compulsory.");
            }

            User user = verifyTeacherAndGetUser(authHeader);
            List<Teacher> teachers = teacherRepository.findAllByUserIdOrId(user.getId()).stream()
                    .filter(t -> t.getUser() != null && t.getUser().getId().equals(user.getId()))
                    .collect(Collectors.toList());
            List<Long> teacherIds = teachers.stream().map(Teacher::getId).collect(Collectors.toList());

            Assessment assessment = assessmentRepository.findById(assessmentId)
                    .orElseThrow(() -> new TeacherConsoleException(404, "Assessment not found"));

            SchoolClass schoolClass = schoolClassRepository.findById(classId)
                    .orElseThrow(() -> new TeacherConsoleException(404, "School class not found"));

            // Verification check: must be Class Teacher of this class OR teach any subject in this class
            boolean isClassTeacher = schoolClass.getClassTeacher() != null && teacherIds.contains(schoolClass.getClassTeacher().getId());
            boolean isSubjectTeacher = false;
            List<ClassSectionSubject> cssList = getActiveSubjectsForClass(classId);
            for (ClassSectionSubject css : cssList) {
                if (isTeacherAssignedToCss(teacherIds, css)) {
                    isSubjectTeacher = true;
                    break;
                }
            }

            if (!isClassTeacher && !isSubjectTeacher && user.getRole() != Role.Admin) {
                throw new TeacherConsoleException(403, "Access Denied: You are not authorized to view the timetable schedule for this class.");
            }

            // Fetch timetable assessment mappings matching assessment and class
            List<MapTimetableAssessment> timetableList = mapTimetableAssessmentRepository.findByAssessmentIdAndIsDeletedFalse(assessmentId).stream()
                    .filter(mta -> mta.getSchoolClass() != null && mta.getSchoolClass().getId().equals(classId))
                    .collect(Collectors.toList());

            List<AssessmentTimetableSlotDto> scheduleSlots = new ArrayList<>();
            java.time.format.DateTimeFormatter dateFormatter = java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd");
            java.time.format.DateTimeFormatter timeFormatter = java.time.format.DateTimeFormatter.ofPattern("hh:mm a");

            for (MapTimetableAssessment mta : timetableList) {
                String dateStr = "";
                String dayStr = "";
                String timeSlotStr = "";

                if (mta.getFromTimestamp() != null) {
                    java.time.Instant instant = java.time.Instant.ofEpochMilli(mta.getFromTimestamp());
                    java.time.ZonedDateTime zdt = instant.atZone(java.time.ZoneOffset.UTC);
                    dateStr = zdt.toLocalDate().format(dateFormatter);
                    dayStr = zdt.getDayOfWeek().name();
                    if (dayStr.length() > 0) {
                        dayStr = dayStr.substring(0, 1).toUpperCase() + dayStr.substring(1).toLowerCase();
                    }

                    if (mta.getToTimestamp() != null) {
                        java.time.ZonedDateTime zdtTo = java.time.Instant.ofEpochMilli(mta.getToTimestamp()).atZone(java.time.ZoneOffset.UTC);
                        timeSlotStr = zdt.toLocalTime().format(timeFormatter) + " - " + zdtTo.toLocalTime().format(timeFormatter);
                    }
                }

                String subjectName = mta.getClassSectionSubject() != null && mta.getClassSectionSubject().getSubject() != null ?
                        mta.getClassSectionSubject().getSubject().getSubjectName() : "N/A";

                scheduleSlots.add(new AssessmentTimetableSlotDto(
                        dateStr,
                        dayStr,
                        subjectName,
                        timeSlotStr,
                        assessment.getMaxMarks()
                ));
            }

            // Deduce Type
            String title = assessment.getAssessmentName();
            String type = "Formative Exam";
            if (title != null) {
                String lower = title.toLowerCase();
                if (lower.contains("mid") || lower.contains("final") || lower.contains("annual") || lower.contains("summative")) {
                    type = "Summative Exam";
                } else if (lower.contains("unit test")) {
                    type = "Unit Test";
                } else if (lower.contains("formative") || lower.contains("quiz")) {
                    type = "Quiz";
                }
            }

            // Deduce Status
            long now = System.currentTimeMillis();
            String status = "Active";
            if (assessment.getStartDate() != null && java.time.LocalDate.now().isBefore(assessment.getStartDate())) {
                status = "Upcoming";
            } else if (assessment.getEndDate() != null && java.time.LocalDate.now().isAfter(assessment.getEndDate())) {
                status = "Completed";
            }

            String ayName = formatAcademicYear(assessment.getAcademicYear());

            TeacherConsoleAssessmentTimetableResponseDto responseDto = new TeacherConsoleAssessmentTimetableResponseDto(
                    title,
                    schoolClass.getName(),
                    ayName,
                    type,
                    status,
                    scheduleSlots
            );

            return new ApiResponse(200, responseDto);
        } catch (TeacherConsoleException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new TeacherConsoleException(500, "Error fetching assessment timetable: " + ex.getMessage());
        }
    }

    private Teacher resolveTeacherForSlot(TimetableSlot s, Long classId) {
        if (s == null) return null;

        // 1. Direct slot teacher
        if (s.getTeacher() != null) {
            return s.getTeacher();
        }

        ClassSectionSubject css = s.getClassSectionSubject();
        if (css != null) {
            // 2. Query TeacherSubjectMapping by css.getId()
            List<TeacherSubjectMapping> mappings = teacherSubjectMappingRepository.findByClassSectionSubjectId(css.getId());
            if (mappings != null && !mappings.isEmpty()) {
                for (TeacherSubjectMapping m : mappings) {
                    if (m.getTeacher() != null && !Boolean.FALSE.equals(m.getIsActive())) {
                        return m.getTeacher();
                    }
                }
            }

            // 3. Fallback: Query TeacherSubjectMapping across all CSS matching classId and subjectId
            if (css.getSubject() != null && classId != null) {
                Long subId = css.getSubject().getId();
                List<ClassSectionSubject> classCssList = classSectionSubjectRepository.findBySchoolClassId(classId);
                List<ClassSectionSubject> matchingCss = classCssList.stream()
                        .filter(c -> c.getSubject() != null && c.getSubject().getId().equals(subId))
                        .collect(Collectors.toList());

                if (!matchingCss.isEmpty()) {
                    List<TeacherSubjectMapping> fallbackMappings = teacherSubjectMappingRepository.findByClassSectionSubjectIn(matchingCss);
                    for (TeacherSubjectMapping m : fallbackMappings) {
                        if (m.getTeacher() != null && !Boolean.FALSE.equals(m.getIsActive())) {
                            return m.getTeacher();
                        }
                    }
                }
            }

            // 4. Fallback: Direct teacher on ClassSectionSubject
            if (css.getTeacher() != null) {
                return css.getTeacher();
            }
        }

        return null;
    }

    public ApiResponse getDashboardData(String authHeader) {
        User user = verifyTeacherAndGetUser(authHeader);
        List<Teacher> teachers = teacherRepository.findAllByUserIdOrId(user.getId()).stream()
                .filter(t -> t.getUser() != null && t.getUser().getId().equals(user.getId()))
                .collect(Collectors.toList());
        if (teachers.isEmpty()) {
            throw new TeacherConsoleException(404, "Teacher record not found");
        }
        Teacher teacher = teachers.get(0);

        // Resolve Academic Year using local system date & time
        LocalDateTime now = LocalDateTime.now();
        List<AcademicYear> allYears = academicYearRepository.findAll();
        AcademicYear academicYear = null;
        for (AcademicYear ay : allYears) {
            if (ay.getFromTimestamp() != null && ay.getToTimestamp() != null) {
                if (!now.isBefore(ay.getFromTimestamp()) && !now.isAfter(ay.getToTimestamp())) {
                    academicYear = ay;
                    break;
                }
            }
        }
        if (academicYear == null && !allYears.isEmpty()) {
            allYears.sort((a, b) -> b.getFromTimestamp().compareTo(a.getFromTimestamp()));
            academicYear = allYears.get(0);
        }
        if (academicYear == null) {
            return new ApiResponse(404, "No academic year found in the system.");
        }
        Long ayId = academicYear.getId();

        // 1. Overview DTO
        List<SchoolClass> schoolClasses = getTeacherWorkedClasses(teachers, ayId);
        List<String> classNames = schoolClasses.stream().map(SchoolClass::getName).distinct().collect(Collectors.toList());

        List<ClassSectionSubject> directCssList = classSectionSubjectRepository.findByTeacherId(teacher.getId());
        List<TeacherSubjectMapping> mappings = teacherSubjectMappingRepository.findByTeacherId(teacher.getId());
        Set<ClassSectionSubject> teacherCssSet = new HashSet<>();
        for (ClassSectionSubject css : directCssList) {
            if (css != null && css.getAcademicYear() != null && css.getAcademicYear().getId().equals(ayId)) {
                teacherCssSet.add(css);
            }
        }
        for (TeacherSubjectMapping m : mappings) {
            if (m.getClassSectionSubject() != null && (m.getIsActive() == null || m.getIsActive())) {
                ClassSectionSubject css = m.getClassSectionSubject();
                if (css.getAcademicYear() != null && css.getAcademicYear().getId().equals(ayId)) {
                    teacherCssSet.add(css);
                }
            }
        }
        Set<Subject> subjects = teacherCssSet.stream()
                .map(ClassSectionSubject::getSubject)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());
        List<String> subjectNames = subjects.stream().map(Subject::getSubjectName).distinct().collect(Collectors.toList());

        List<TeacherDashboardResponseDto.ClassStudentCountDto> studentsPerClass = new ArrayList<>();
        int totalStudents = 0;
        List<Student> teacherStudentsList = new ArrayList<>();
        for (SchoolClass sc : schoolClasses) {
            List<Student> studentsInClass = studentRepository.findAllBySchoolClassId(sc.getId());
            int count = studentsInClass.size();
            totalStudents += count;
            teacherStudentsList.addAll(studentsInClass);
            studentsPerClass.add(new TeacherDashboardResponseDto.ClassStudentCountDto(sc.getName(), count, 0.0));
        }
        for (TeacherDashboardResponseDto.ClassStudentCountDto dto : studentsPerClass) {
            if (totalStudents > 0) {
                dto.setPercentage(Math.round((double) dto.getCount() / totalStudents * 1000.0) / 10.0);
            }
        }

        TeacherDashboardResponseDto.OverviewDto overview = new TeacherDashboardResponseDto.OverviewDto(
                schoolClasses.size(),
                classNames,
                subjectNames.size(),
                subjectNames,
                totalStudents,
                studentsPerClass
        );

        // 2. Timeline DTO (Daily view)
        LocalDate todayDate = LocalDate.now();
        java.time.DayOfWeek currentDayOfWeek = todayDate.getDayOfWeek();
        List<TimetableSlot> slots = timetableSlotRepository.findByTeacherIdAndDayOfWeek(teacher.getId(), currentDayOfWeek);
        if (slots.isEmpty()) {
            slots = timetableSlotRepository.findByTeacherIdAndDayOfWeek(teacher.getId(), java.time.DayOfWeek.MONDAY);
        }

        Map<Long, String> periodSubjectMap = new HashMap<>();
        for (TimetableSlot slot : slots) {
            if (slot.getTimePeriod() != null && slot.getClassSectionSubject() != null && slot.getClassSectionSubject().getSubject() != null) {
                periodSubjectMap.put(slot.getTimePeriod().getId(), slot.getClassSectionSubject().getSubject().getSubjectName());
            }
        }

        List<TimePeriod> timePeriods = new ArrayList<>();
        if (!schoolClasses.isEmpty()) {
            timePeriods = timePeriodRepository.findBySchoolClassIdAndAcademicYearIdOrderBySequenceOrderAsc(schoolClasses.get(0).getId(), ayId);
        }

        java.time.LocalTime nowTime = java.time.LocalTime.now();
        List<TeacherDashboardResponseDto.TimetablePeriodDto> periodsList = new ArrayList<>();
        String activePeriodName = "None";

        for (TimePeriod tp : timePeriods) {
            String pName = tp.getPeriodName();
            java.time.format.DateTimeFormatter timeForm = java.time.format.DateTimeFormatter.ofPattern("hh:mm a");
            String sTime = tp.getStartTime().format(timeForm);
            String subName;
            String status;

            if (Boolean.TRUE.equals(tp.getIsBreak())) {
                subName = tp.getPeriodName();
                status = "FREE";
            } else {
                subName = periodSubjectMap.getOrDefault(tp.getId(), "No Class");
                if ("No Class".equals(subName)) {
                    status = "FREE";
                } else {
                    if (nowTime.isBefore(tp.getStartTime())) {
                        status = "UPCOMING";
                    } else if (nowTime.isAfter(tp.getEndTime())) {
                        status = "COMPLETED";
                    } else {
                        status = "ONGOING";
                        activePeriodName = pName;
                    }
                }
            }
            periodsList.add(new TeacherDashboardResponseDto.TimetablePeriodDto(pName, sTime, subName, status));
        }

        java.time.format.DateTimeFormatter dateForm = java.time.format.DateTimeFormatter.ofPattern("EEEE, d MMM yyyy h:mm a");
        String dateString = LocalDateTime.now().format(dateForm);
        if (!"None".equals(activePeriodName)) {
            dateString += " (" + activePeriodName + " Active)";
        }
        TeacherDashboardResponseDto.TimelineDto timeline = new TeacherDashboardResponseDto.TimelineDto(dateString, activePeriodName, periodsList);

        // 3. Birthdays DTO
        List<TeacherDashboardResponseDto.BirthdayItemDto> birthdayList = new ArrayList<>();
        long bTodayCount = 0;
        long bTomorrowCount = 0;
        long bThisWeekCount = 0;
        int currentMonth = todayDate.getMonthValue();

        Set<Long> processedStudentIds = new HashSet<>();
        for (Student s : teacherStudentsList) {
            if (processedStudentIds.contains(s.getId())) continue;
            processedStudentIds.add(s.getId());

            User u = s.getUser();
            if (u != null && u.getDateOfBirth() != null && u.getDateOfBirth().getMonthValue() == currentMonth) {
                int age = todayDate.getYear() - u.getDateOfBirth().getYear();
                LocalDate birthdayThisYear = u.getDateOfBirth().withYear(todayDate.getYear());
                String bStatus;
                if (birthdayThisYear.isEqual(todayDate)) {
                    bStatus = "Celebrated Today";
                    bTodayCount++;
                } else if (birthdayThisYear.isEqual(todayDate.plusDays(1))) {
                    bStatus = "Upcoming Tomorrow";
                    bTomorrowCount++;
                } else {
                    bStatus = "Upcoming";
                }

                if (isBirthdayThisWeek(birthdayThisYear, todayDate)) {
                    bThisWeekCount++;
                }

                String className = s.getSchoolClass() != null ? s.getSchoolClass().getName() : "Student";
                birthdayList.add(new TeacherDashboardResponseDto.BirthdayItemDto(
                        u.getFirstName() + " " + (u.getLastName() != null ? u.getLastName() : ""),
                        className,
                        u.getDateOfBirth(),
                        age,
                        bStatus
                ));
            }
        }
        birthdayList.sort(Comparator.comparingInt(b -> b.getDateOfBirth().getDayOfMonth()));

        TeacherDashboardResponseDto.BirthdaysDto birthdays = new TeacherDashboardResponseDto.BirthdaysDto(
                bTodayCount,
                bTomorrowCount,
                bThisWeekCount,
                (long) birthdayList.size(),
                birthdayList
        );

        // 4. Assessment Progress DTO
        List<Assessment> assessments = assessmentRepository.findByAcademicYearIdAndNotDeleted(ayId);
        
        Set<Long> teacherWorkedClassIds = schoolClasses.stream().map(SchoolClass::getId).collect(Collectors.toSet());
        List<MappedAssessmentClass> teacherMacs = mappedAssessmentClassRepository.findMappedClassesByAcademicYearId(ayId).stream()
                .filter(mac -> mac.getSchoolClass() != null && teacherWorkedClassIds.contains(mac.getSchoolClass().getId()))
                .collect(Collectors.toList());

        Set<Long> activeAssessmentIds = teacherMacs.stream().map(mac -> mac.getAssessment().getId()).collect(Collectors.toSet());
        List<Assessment> teacherAssessments = assessments.stream()
                .filter(a -> activeAssessmentIds.contains(a.getId()))
                .collect(Collectors.toList());

        long aTotal = teacherAssessments.size();
        long aCompleted = 0;
        long aOngoing = 0;
        long aUpcoming = 0;

        for (Assessment a : teacherAssessments) {
            LocalDate start = a.getStartDate();
            LocalDate end = a.getEndDate();
            if (start == null || end == null) {
                aOngoing++;
                continue;
            }
            if (end.isBefore(todayDate)) {
                aCompleted++;
            } else if (start.isAfter(todayDate)) {
                aUpcoming++;
            } else {
                aOngoing++;
            }
        }

        double aCompPct = aTotal > 0 ? Math.round((double) aCompleted / aTotal * 1000.0) / 10.0 : 0.0;
        double aOngPct = aTotal > 0 ? Math.round((double) aOngoing / aTotal * 1000.0) / 10.0 : 0.0;
        double aUpPct = aTotal > 0 ? Math.round((100.0 - aCompPct - aOngPct) * 10.0) / 10.0 : 0.0;
        if (aUpPct < 0) aUpPct = 0.0;

        // Pending Marks Entry
        long totalPendingMarks = 0;
        String pendingAlert = null;
        long maxPendingForSingleSubject = 0;
        String maxPendingClassSubjectInfo = "";

        Map<Long, Long> studentsPerSection = new HashMap<>();
        for (Student s : teacherStudentsList) {
            if (s.getClassSection() != null) {
                studentsPerSection.put(s.getClassSection().getId(), studentsPerSection.getOrDefault(s.getClassSection().getId(), 0L) + 1L);
            }
        }

        for (Assessment a : teacherAssessments) {
            List<MappedAssessmentClass> macsForA = teacherMacs.stream()
                    .filter(mac -> mac.getAssessment().getId().equals(a.getId()))
                    .collect(Collectors.toList());

            for (MappedAssessmentClass mac : macsForA) {
                SchoolClass sc = mac.getSchoolClass();
                List<ClassSection> sectionsInClass = classSectionRepository.findBySchoolClassIdAndIsActiveTrue(sc.getId());
                for (ClassSection cs : sectionsInClass) {
                    Long sectionId = cs.getId();
                    List<ClassSectionSubject> teacherCssInSection = teacherCssSet.stream()
                            .filter(css -> css.getClassSection() != null && css.getClassSection().getId().equals(sectionId))
                            .collect(Collectors.toList());

                    for (ClassSectionSubject css : teacherCssInSection) {
                        long studentCount = studentsPerSection.getOrDefault(sectionId, 0L);
                        List<MapAssessmentMarks> enteredMarks = mapAssessmentMarksRepository.findByFilters(null, a.getId(), sc.getId(), css.getSubject().getId()).stream()
                                .filter(m -> m.getStudent() != null && m.getStudent().getClassSection() != null && m.getStudent().getClassSection().getId().equals(sectionId))
                                .collect(Collectors.toList());

                        long actual = enteredMarks.size();
                        long unentered = Math.max(0L, studentCount - actual);
                        totalPendingMarks += unentered;

                        if (unentered > maxPendingForSingleSubject) {
                            maxPendingForSingleSubject = unentered;
                            maxPendingClassSubjectInfo = sc.getName() + " " + css.getSubject().getSubjectName();
                        }
                    }
                }
            }
        }

        if (totalPendingMarks > 0) {
            pendingAlert = totalPendingMarks + " Marks Pending Entry - " + maxPendingClassSubjectInfo + " Marks entry is overdue.";
        }

        TeacherDashboardResponseDto.AssessmentProgressDto assessmentProgress = new TeacherDashboardResponseDto.AssessmentProgressDto(
                aTotal,
                aCompleted,
                aOngoing,
                aUpcoming,
                aCompPct,
                aOngPct,
                aUpPct,
                pendingAlert,
                totalPendingMarks
        );

        // 5. Assignments DTO
        List<Assignment> teacherAssignments = assignmentRepository.findByFilters(ayId, null, null, teacher.getId());
        List<TeacherDashboardResponseDto.AssignmentItemDto> assignmentItems = new ArrayList<>();
        int activeAssignmentsCount = 0;

        for (Assignment assign : teacherAssignments) {
            if (Boolean.TRUE.equals(assign.getIsActive()) && !Boolean.TRUE.equals(assign.getIsDeleted())) {
                activeAssignmentsCount++;
            }

            long totalCount = studentRepository.findAllBySchoolClassId(assign.getSchoolClass().getId()).size();
            long submittedCount = studentAssignmentRepository.countByAssignmentIdAndStatus(assign.getId(), "Submitted");
            long pendingCount = Math.max(0L, totalCount - submittedCount);
            double donePercentage = totalCount > 0 ? Math.round((double) submittedCount / totalCount * 1000.0) / 10.0 : 0.0;

            assignmentItems.add(new TeacherDashboardResponseDto.AssignmentItemDto(
                    assign.getId(),
                    assign.getSchoolClass().getName(),
                    assign.getTitle(),
                    (int) submittedCount,
                    (int) totalCount,
                    (int) pendingCount,
                    donePercentage,
                    assign.getDueDate()
            ));
        }

        assignmentItems.sort(Comparator.comparing(TeacherDashboardResponseDto.AssignmentItemDto::getDueDate));
        List<TeacherDashboardResponseDto.AssignmentItemDto> dashboardAssignmentsList = assignmentItems.stream()
                .limit(4)
                .collect(Collectors.toList());

        TeacherDashboardResponseDto.AssignmentsTrackerDto assignments = new TeacherDashboardResponseDto.AssignmentsTrackerDto(
                activeAssignmentsCount,
                dashboardAssignmentsList
        );

        TeacherDashboardResponseDto dashboardResponse = new TeacherDashboardResponseDto(
                overview,
                timeline,
                birthdays,
                assessmentProgress,
                assignments
        );

        return new ApiResponse(200, dashboardResponse);
    }

    private boolean isBirthdayThisWeek(LocalDate birthdayThisYear, LocalDate today) {
        LocalDate startOfWeek = today.with(java.time.temporal.TemporalAdjusters.previousOrSame(java.time.DayOfWeek.MONDAY));
        LocalDate endOfWeek = today.with(java.time.temporal.TemporalAdjusters.nextOrSame(java.time.DayOfWeek.SUNDAY));
        return !birthdayThisYear.isBefore(startOfWeek) && !birthdayThisYear.isAfter(endOfWeek);
    }

    public ApiResponse getAssignmentSubmissions(String authHeader, Long assignmentId) {
        verifyTeacherAndGetUser(authHeader);

        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new TeacherConsoleException(404, "Assignment not found"));

        SchoolClass sc = assignment.getSchoolClass();
        String className = sc != null ? sc.getName() : "N/A";
        String subject = assignment.getSubject() != null ? assignment.getSubject().getSubjectName() : "N/A";
        
        DateTimeFormatter dueFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
        String dueDateStr = assignment.getDueDate() != null ? assignment.getDueDate().format(dueFormatter) : "N/A";

        // Query all students assigned to this class
        List<Student> students = studentRepository.findAllBySchoolClassId(sc.getId());

        // Query all submissions for this assignment
        List<StudentAssignment> submissions = studentAssignmentRepository.findByAssignmentId(assignmentId);
        Map<Long, StudentAssignment> submissionMap = submissions.stream()
                .collect(Collectors.toMap(sa -> sa.getStudent().getId(), sa -> sa, (sa1, sa2) -> sa1));

        DateTimeFormatter submitFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd hh:mm a", Locale.ENGLISH);
        String s3BaseUrl = "https://" + bucketName + ".s3." + region + ".amazonaws.com/";

        List<TeacherAssignmentSubmissionsResponseDto.SubmissionDto> submissionDtos = new ArrayList<>();
        for (Student student : students) {
            Long studentId = student.getId();
            String name = student.getUser() != null ? (student.getUser().getFirstName() + (student.getUser().getLastName() != null ? " " + student.getUser().getLastName() : "")) : "N/A";
            String rollNo = student.getRollNo() != null ? student.getRollNo() : "";
            
            StudentAssignment sa = submissionMap.get(studentId);
            String status = "Pending";
            String submittedDateStr = "-";
            String fileUrl = null;

            if (sa != null) {
                status = sa.getStatus() != null ? sa.getStatus() : "Pending";
                if (sa.getSubmittedAt() != null) {
                    submittedDateStr = sa.getSubmittedAt().format(submitFormatter);
                }
                
                String dbFileUrl = sa.getFileUrl();
                if (dbFileUrl != null && !dbFileUrl.trim().isEmpty()) {
                    String rawUrl;
                    if (dbFileUrl.startsWith("http://") || dbFileUrl.startsWith("https://")) {
                        rawUrl = dbFileUrl;
                    } else {
                        rawUrl = s3BaseUrl + dbFileUrl;
                    }
                    try {
                        fileUrl = "/api/v1/public/assignments/submissions/download?fileUrl=" + 
                                  java.net.URLEncoder.encode(rawUrl, "UTF-8");
                    } catch (java.io.UnsupportedEncodingException e) {
                        fileUrl = rawUrl;
                    }
                }
            }

            submissionDtos.add(new TeacherAssignmentSubmissionsResponseDto.SubmissionDto(
                    studentId,
                    name,
                    rollNo,
                    submittedDateStr,
                    status,
                    fileUrl
            ));
        }

        TeacherAssignmentSubmissionsResponseDto response = new TeacherAssignmentSubmissionsResponseDto(
                className,
                subject,
                dueDateStr,
                submissionDtos
        );

        return new ApiResponse(200, response);
    }
}

