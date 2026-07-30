package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.*;
import com.vidhyardhi.backend.entity.*;
import com.vidhyardhi.backend.enums.Role;
import com.vidhyardhi.backend.exceptions.TeacherConsoleException;
import com.vidhyardhi.backend.repository.*;
import com.vidhyardhi.backend.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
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
                for (ClassSectionSubject css : cssList) {
                    if (css.getSubject() != null) {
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
        if (css.getTeacher() != null && teacherIds.contains(css.getTeacher().getId())) {
            return true;
        }
        List<TeacherSubjectMapping> mappings = teacherSubjectMappingRepository.findByClassSectionSubjectId(css.getId());
        for (TeacherSubjectMapping m : mappings) {
            if (m.getTeacher() != null && teacherIds.contains(m.getTeacher().getId()) && (m.getIsActive() == null || m.getIsActive())) {
                return true;
            }
        }
        return false;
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
}
