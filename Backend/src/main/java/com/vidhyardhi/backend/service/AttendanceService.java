package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.*;
import com.vidhyardhi.backend.entity.*;
import com.vidhyardhi.backend.exceptions.AttendanceException;
import com.vidhyardhi.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AttendanceService {

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private StudentAttendanceRepository studentAttendanceRepository;

    @Autowired
    private SchoolClassRepository schoolClassRepository;

    @Autowired
    private ClassSectionRepository classSectionRepository;

    @Autowired
    private TimePeriodRepository timePeriodRepository;

    @Autowired
    private ClassSectionSubjectRepository classSectionSubjectRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private TeacherRepository teacherRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TimetableSlotRepository timetableSlotRepository;

    @Autowired
    private TeacherSubjectMappingRepository teacherSubjectMappingRepository;

    @Autowired
    private LogStudentAttendanceRepository logStudentAttendanceRepository;

    @Autowired
    private AcademicYearRepository academicYearRepository;

    private User getLoggedInUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getName())) {
            throw new AttendanceException(401, "User is not authenticated");
        }
        String identifier = auth.getName();
        return userRepository.findByEmailOrPhoneNumber(identifier, identifier)
                .orElseThrow(() -> new AttendanceException(404, "Authenticated user not found in the database"));
    }

    private boolean isAssignedSubjectTeacher(User user, ClassSectionSubject css) {
        if (user == null || css == null) return false;
        
        // 1. Direct assignment check
        if (css.getTeacher() != null && css.getTeacher().getUser() != null 
                && css.getTeacher().getUser().getId().equals(user.getId())) {
            return true;
        }

        // 2. Mapping table assignment check
        List<Teacher> teachers = teacherRepository.findAllByUserIdOrId(user.getId());
        for (Teacher t : teachers) {
            List<TeacherSubjectMapping> mappings = teacherSubjectMappingRepository.findByTeacherId(t.getId());
            for (TeacherSubjectMapping m : mappings) {
                if (m.getClassSectionSubject() != null && m.getClassSectionSubject().getId().equals(css.getId()) 
                        && (m.getIsActive() == null || m.getIsActive())) {
                    return true;
                }
            }
        }
        return false;
    }

    private boolean isTeacherAssignedToSession(User user, SchoolClass schoolClass, ClassSectionSubject css, LocalDate date, TimePeriod period) {
        if (user == null) return false;

        List<Teacher> teachers = teacherRepository.findAllByUserIdOrId(user.getId());

        // 1. Check if any of these teachers is the class teacher for school_class_id
        if (schoolClass != null && schoolClass.getClassTeacher() != null) {
            for (Teacher t : teachers) {
                if (schoolClass.getClassTeacher().getId().equals(t.getId())) {
                    return true;
                }
            }
        }

        // 2. Check if the user is assigned to the class_section_subject_id (direct or mapping)
        if (css != null && isAssignedSubjectTeacher(user, css)) {
            return true;
        }

        // 3. Check timetable slot assignment (timetable_grid)
        if (date != null && period != null && schoolClass != null) {
            // Day of week parsing from the date parameter using user's timezone (Asia/Kolkata / +05:30)
            java.time.ZoneId zoneId = java.time.ZoneId.of("Asia/Kolkata");
            java.time.ZonedDateTime zonedDateTime = date.atStartOfDay(zoneId);
            java.time.DayOfWeek dayOfWeek = zonedDateTime.getDayOfWeek();

            Long sectionId = (css != null && css.getClassSection() != null) ? css.getClassSection().getId() : null;
            Optional<TimetableSlot> slotOpt = timetableSlotRepository.findByClassSectionPeriodAndDay(
                    schoolClass.getId(), sectionId, period.getId(), dayOfWeek
            );
            if (slotOpt.isPresent()) {
                TimetableSlot slot = slotOpt.get();
                if (slot.getTeacher() != null) {
                    for (Teacher t : teachers) {
                        if (slot.getTeacher().getId().equals(t.getId())) {
                            return true;
                        }
                    }
                }
                if (slot.getClassSectionSubject() != null && isAssignedSubjectTeacher(user, slot.getClassSectionSubject())) {
                    return true;
                }
            }
        }

        return false;
    }

    private void verifyAttendanceWritePermission(SchoolClass schoolClass, ClassSectionSubject css, LocalDate date, TimePeriod period) {
        User user = getLoggedInUser();

        // 1. Admin role always allowed
        if (user.getRole() == com.vidhyardhi.backend.enums.Role.Admin) {
            return;
        }

        // 2. Only Teachers can record/edit attendance
        if (user.getRole() != com.vidhyardhi.backend.enums.Role.Teacher) {
            throw new AttendanceException(403, "Access Denied: Only teachers or admins can record attendance");
        }

        // 3. Find if Teacher entities linked to user exist
        List<Teacher> teachers = teacherRepository.findAllByUserIdOrId(user.getId());
        if (teachers.isEmpty()) {
            throw new AttendanceException(403, "Access Denied: Teacher profile not found");
        }

        AcademicYear targetAy = null;
        if (css != null) {
            targetAy = css.getAcademicYear();
        } else if (schoolClass != null) {
            targetAy = schoolClass.getAcademicYear();
        }

        if (targetAy != null) {
            boolean hasProfileInYear = false;
            for (Teacher t : teachers) {
                if (t.getAcademicYear() != null && t.getAcademicYear().getId().equals(targetAy.getId())) {
                    hasProfileInYear = true;
                    break;
                }
            }
            if (!hasProfileInYear) {
                String yearString = "the target academic year";
                if (targetAy.getFromTimestamp() != null && targetAy.getToTimestamp() != null) {
                    yearString = targetAy.getFromTimestamp().getYear() + "-" + targetAy.getToTimestamp().getYear();
                }
                throw new AttendanceException(403, "Access Denied: You have not been promoted to the Academic Year " + yearString + " yet. Please contact the administrator.");
            }
        }

        if (!isTeacherAssignedToSession(user, schoolClass, css, date, period)) {
            throw new AttendanceException(403, "Access Denied: You are not the assigned Class Teacher or Subject Teacher for this session.");
        }
    }

    @Transactional
    public ApiResponse recordAttendance(AttendanceRequest request) {
        if (request.getDate() == null) {
            throw new AttendanceException(400, "Attendance date is required");
        }

        SchoolClass schoolClass = schoolClassRepository.findById(request.getSchoolClassId())
                .orElseThrow(() -> new AttendanceException(404, "School class not found"));

        ClassSectionSubject css = null;
        if (request.getClassSectionSubjectId() != null) {
            css = classSectionSubjectRepository.findById(request.getClassSectionSubjectId())
                    .orElseThrow(() -> new AttendanceException(404, "ClassSectionSubject not found"));
        }

        ClassSection classSection = null;
        if (request.getClassSectionId() != null) {
            classSection = classSectionRepository.findById(request.getClassSectionId())
                    .orElseThrow(() -> new AttendanceException(404, "Class section not found"));
        } else if (css != null && css.getClassSection() != null) {
            classSection = css.getClassSection();
        }

        TimePeriod period = timePeriodRepository.findById(request.getTimePeriodId())
                .orElseThrow(() -> new AttendanceException(404, "Time period not found"));

        // Verify Security Permissions
        verifyAttendanceWritePermission(schoolClass, css, request.getDate(), period);

        // Check if attendance already recorded for this combination
        List<Attendance> existing = attendanceRepository
                .findBySchoolClassIdAndClassSectionIdAndTimePeriodIdAndDate(
                        schoolClass.getId(),
                        classSection != null ? classSection.getId() : null,
                        period.getId(),
                        request.getDate()
                );

        if (!existing.isEmpty()) {
            throw new AttendanceException(400, "Attendance already recorded for this class, period and date. Use update endpoint instead.");
        }

        User loggedInUser = getLoggedInUser();

        Attendance attendance = new Attendance(
                request.getDate(),
                schoolClass,
                classSection,
                period,
                css,
                loggedInUser,
                LocalDateTime.now(java.time.ZoneId.of("Asia/Kolkata"))
        );
        // Validate request records first
        if (request.getRecords() != null) {
            for (AttendanceRequest.StudentAttendanceRecord record : request.getRecords()) {
                Student student = studentRepository.findById(record.getStudentId())
                        .orElseThrow(() -> new AttendanceException(404, "Student not found "));

                // Validate student belongs to class
                if (student.getSchoolClass() == null || !student.getSchoolClass().getId().equals(schoolClass.getId())) {
                    throw new AttendanceException(400, "Student with ID " + student.getId() + " does not belong to class: " + schoolClass.getId());
                }
            }
        }

        attendance = attendanceRepository.save(attendance);

        // Fetch all active students belonging to this class
        List<Student> classStudents = studentRepository.findAllNonDeletedStudents().stream()
                .filter(s -> s.getSchoolClass() != null && s.getSchoolClass().getId().equals(schoolClass.getId()))
                .collect(Collectors.toList());

        // Map request records by student ID for O(1) lookup
        Map<Long, AttendanceRequest.StudentAttendanceRecord> requestRecords = new HashMap<>();
        if (request.getRecords() != null) {
            for (AttendanceRequest.StudentAttendanceRecord r : request.getRecords()) {
                requestRecords.put(r.getStudentId(), r);
            }
        }

        // Create an attendance record for EVERY student in the class (defaulting to Present)
        for (Student student : classStudents) {
            AttendanceRequest.StudentAttendanceRecord requestRecord = requestRecords.get(student.getId());

            Boolean status = true; // default to Present (true)
            String remarks = null;

            if (requestRecord != null) {
                status = requestRecord.getStatus() != null ? requestRecord.getStatus() : true;
                remarks = requestRecord.getRemarks();
            }

            StudentAttendance detail = new StudentAttendance(
                    attendance,
                    student,
                    status,
                    remarks
            );
            detail = studentAttendanceRepository.save(detail);

            // Write Audit Log for initial creation
            Teacher recorderTeacher = null;
            if (loggedInUser.getRole() == com.vidhyardhi.backend.enums.Role.Teacher) {
                recorderTeacher = teacherRepository.findByUserId(loggedInUser.getId()).orElse(null);
            }

            LogStudentAttendance auditLog = new LogStudentAttendance(
                    student,
                    attendance,
                    loggedInUser,
                    recorderTeacher,
                    status,
                    remarks,
                    LocalDateTime.now(java.time.ZoneId.of("Asia/Kolkata"))
            );
            logStudentAttendanceRepository.save(auditLog);
        }

        ApiResponse response = new ApiResponse(200, "Attendance recorded successfully");
        Map<String, Object> data = new HashMap<>();
        data.put("id", attendance.getId());
        data.put("attendance_id", attendance.getId());
        response.setData(data);
        return response;
    }

    @Transactional
    public ApiResponse updateAttendance(Long id, AttendanceRequest request) {
        Attendance attendance = attendanceRepository.findById(id)
                .orElseThrow(() -> new AttendanceException(404, "Attendance record not found"));

        // Verify Security Permissions on existing record context
        verifyAttendanceWritePermission(attendance.getSchoolClass(), attendance.getClassSectionSubject(), attendance.getDate(), attendance.getTimePeriod());

        if (request.getDate() != null) {
            attendance.setDate(request.getDate());
        }

        attendanceRepository.save(attendance);

        // Process details updates
        if (request.getRecords() != null) {
            List<StudentAttendance> existingDetails = studentAttendanceRepository.findByAttendanceId(id);
            Map<Long, StudentAttendance> detailMap = existingDetails.stream()
                    .collect(Collectors.toMap(d -> d.getStudent().getId(), d -> d));

            for (AttendanceRequest.StudentAttendanceRecord r : request.getRecords()) {
                StudentAttendance detail = detailMap.get(r.getStudentId());
                if (detail == null) {
                    throw new AttendanceException(400, "Student with ID " + r.getStudentId() + " is not registered in this attendance session. Only enrolled class students can be updated.");
                }

                // Validate student belongs to class
                Student student = detail.getStudent();
                if (student.getSchoolClass() == null || !student.getSchoolClass().getId().equals(attendance.getSchoolClass().getId())) {
                    throw new AttendanceException(400, "Student with ID " + student.getId() + " does not belong to class: " + attendance.getSchoolClass().getId());
                }

                if (r.getStatus() != null) {
                    detail.setStatus(r.getStatus());
                }
                detail.setRemarks(r.getRemarks());
                studentAttendanceRepository.save(detail);

                // Write Audit Log for updates
                User loggedInUser = getLoggedInUser();
                Teacher recorderTeacher = null;
                if (loggedInUser.getRole() == com.vidhyardhi.backend.enums.Role.Teacher) {
                    recorderTeacher = teacherRepository.findByUserId(loggedInUser.getId()).orElse(null);
                }

                LogStudentAttendance auditLog = new LogStudentAttendance(
                        student,
                        attendance,
                        loggedInUser,
                        recorderTeacher,
                        detail.getStatus(),
                        detail.getRemarks(),
                        LocalDateTime.now(java.time.ZoneId.of("Asia/Kolkata"))
                );
                logStudentAttendanceRepository.save(auditLog);
            }
        }

        ApiResponse response = new ApiResponse(200, "Attendance updated successfully");
        Map<String, Object> data = new HashMap<>();
        data.put("id", attendance.getId());
        data.put("attendance_id", attendance.getId());
        response.setData(data);
        return response;
    }

    public ApiResponse getHistory(Long classId, LocalDate date) {
        List<Attendance> headers = attendanceRepository.findBySchoolClassIdAndDate(classId, date);

        List<AttendanceResponseDto> dtos = headers.stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());

        return new ApiResponse(200, dtos);
    }

    private List<SchoolClass> getTeacherWorkedClasses(List<Teacher> teachers, Long academicYearId) {
        List<SchoolClass> workedClasses = new ArrayList<>();
        Set<Long> classIds = new HashSet<>();

        for (Teacher t : teachers) {
            // 1. Classes where she is a class teacher
            List<SchoolClass> classTeacherClasses = schoolClassRepository.findByClassTeacherId(t.getId());
            for (SchoolClass sc : classTeacherClasses) {
                if (!classIds.contains(sc.getId())) {
                    if (academicYearId == null || (sc.getAcademicYear() != null && sc.getAcademicYear().getId().equals(academicYearId))) {
                        classIds.add(sc.getId());
                        workedClasses.add(sc);
                    }
                }
            }

            // 2. Classes where she is a subject teacher (direct assignment)
            List<ClassSectionSubject> directCss = classSectionSubjectRepository.findByTeacherId(t.getId());
            for (ClassSectionSubject css : directCss) {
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

    public ApiResponse getOverview(Long academicYearId, Long classId, LocalDate date) {
        if (date == null) {
            date = LocalDate.now(java.time.ZoneId.of("Asia/Kolkata"));
        }

        List<SchoolClass> classes;
        User user = getLoggedInUser();
        if (user.getRole() == com.vidhyardhi.backend.enums.Role.Teacher) {
            List<Teacher> teachers = teacherRepository.findAllByUserIdOrId(user.getId()).stream()
                    .filter(t -> t.getUser() != null && t.getUser().getId().equals(user.getId()))
                    .collect(Collectors.toList());
            classes = getTeacherWorkedClasses(teachers, academicYearId);
        } else {
            classes = schoolClassRepository.findAll();
            if (academicYearId != null) {
                classes = classes.stream()
                        .filter(c -> c.getAcademicYear() != null && c.getAcademicYear().getId().equals(academicYearId))
                        .collect(Collectors.toList());
            }
        }

        if (classId != null) {
            classes = classes.stream()
                    .filter(c -> c.getId().equals(classId))
                    .collect(Collectors.toList());
        }

        List<Student> allStudents = studentRepository.findAllNonDeletedStudents();

        List<Attendance> dayHeaders = attendanceRepository.findByDate(date);
        List<StudentAttendance> dayDetails = new ArrayList<>();
        for (Attendance h : dayHeaders) {
            dayDetails.addAll(studentAttendanceRepository.findByAttendanceId(h.getId()));
        }

        // Map attendance headers by classId
        Map<Long, List<Attendance>> headersByClass = dayHeaders.stream()
                .filter(h -> h.getSchoolClass() != null)
                .collect(Collectors.groupingBy(h -> h.getSchoolClass().getId()));

        // Map details by student
        Map<Long, List<StudentAttendance>> studentRecords = dayDetails.stream()
                .filter(d -> d.getStudent() != null)
                .collect(Collectors.groupingBy(d -> d.getStudent().getId()));

        List<AttendanceOverviewDto.ClassOverview> classOverviewList = new ArrayList<>();
        int totalSchoolPresent = 0;
        int totalSchoolAbsent = 0;
        int totalSchoolStudents = 0;

        for (SchoolClass sc : classes) {
            List<Student> classStudents = allStudents.stream()
                    .filter(s -> s.getSchoolClass() != null && s.getSchoolClass().getId().equals(sc.getId()))
                    .collect(Collectors.toList());

            int classTotal = classStudents.size();
            int classPresent = 0;
            int classAbsent = 0;

            List<Attendance> classHeaders = headersByClass.getOrDefault(sc.getId(), Collections.emptyList());
            boolean isRecorded = !classHeaders.isEmpty();

            if (isRecorded) {
                for (Student s : classStudents) {
                    List<StudentAttendance> records = studentRecords.getOrDefault(s.getId(), Collections.emptyList());
                    if (!records.isEmpty()) {
                        // If marked absent in any period for the day, consider absent overall
                        boolean hasBeenAbsent = records.stream()
                                .anyMatch(r -> Boolean.FALSE.equals(r.getStatus()));
                        if (hasBeenAbsent) {
                            classAbsent++;
                        } else {
                            classPresent++;
                        }
                    } else {
                        classAbsent++;
                    }
                }
            }

            double classPercentage = (isRecorded && classTotal > 0) ? ((double) classPresent / classTotal) * 100.0 : 0.0;
            classPercentage = Math.round(classPercentage * 10.0) / 10.0;

            AttendanceOverviewDto.ClassOverview co = new AttendanceOverviewDto.ClassOverview(
                    sc.getId(),
                    sc.getName(),
                    classTotal,
                    classPresent,
                    classAbsent,
                    classPercentage
            );
            co.setIsRecorded(isRecorded);
            classOverviewList.add(co);

            totalSchoolStudents += classTotal;
            if (isRecorded) {
                totalSchoolPresent += classPresent;
                totalSchoolAbsent += classAbsent;
            }
        }

        int totalRecordedStudents = totalSchoolPresent + totalSchoolAbsent;
        double schoolPercentage = totalRecordedStudents > 0 ? ((double) totalSchoolPresent / totalRecordedStudents) * 100.0 : 0.0;
        schoolPercentage = Math.round(schoolPercentage * 10.0) / 10.0;

        AttendanceOverviewDto overview = new AttendanceOverviewDto(
                totalSchoolStudents,
                totalSchoolPresent,
                totalSchoolAbsent,
                schoolPercentage,
                classOverviewList
        );

        return new ApiResponse(200, overview);
    }

    private AttendanceResponseDto mapToResponseDto(Attendance header) {
        String schoolClassName = header.getSchoolClass() != null ? header.getSchoolClass().getName() : null;
        String sectionName = header.getClassSection() != null ? header.getClassSection().getSectionName() : null;
        String periodName = header.getTimePeriod() != null ? header.getTimePeriod().getPeriodName() : null;
        String subjectName = (header.getClassSectionSubject() != null && header.getClassSectionSubject().getSubject() != null)
                ? header.getClassSectionSubject().getSubject().getSubjectName() : null;

        Long recordedById = header.getRecordedBy() != null ? header.getRecordedBy().getId() : null;
        String recordedByName = "";
        if (header.getRecordedBy() != null) {
            User u = header.getRecordedBy();
            recordedByName = (u.getFirstName() != null ? u.getFirstName() : "") + " " + (u.getLastName() != null ? u.getLastName() : "");
            recordedByName = recordedByName.trim();
        }

        List<StudentAttendance> details = studentAttendanceRepository.findByAttendanceId(header.getId());
        List<AttendanceResponseDto.StudentRecord> records = details.stream()
                .map(d -> {
                    String sName = "";
                    String rollNo = "";
                    if (d.getStudent() != null) {
                        rollNo = d.getStudent().getRollNo();
                        if (d.getStudent().getUser() != null) {
                            User u = d.getStudent().getUser();
                            sName = (u.getFirstName() != null ? u.getFirstName() : "") + " " + (u.getLastName() != null ? u.getLastName() : "");
                            sName = sName.trim();
                        }
                    }
                    return new AttendanceResponseDto.StudentRecord(
                            d.getId(),
                            d.getStudent() != null ? d.getStudent().getId() : null,
                            rollNo,
                            sName,
                            d.getStatus(),
                            d.getRemarks()
                    );
                })
                .collect(Collectors.toList());

        return new AttendanceResponseDto(
                header.getId(),
                header.getDate(),
                header.getSchoolClass() != null ? header.getSchoolClass().getId() : null,
                schoolClassName,
                header.getClassSection() != null ? header.getClassSection().getId() : null,
                sectionName,
                header.getTimePeriod() != null ? header.getTimePeriod().getId() : null,
                periodName,
                header.getClassSectionSubject() != null ? header.getClassSectionSubject().getId() : null,
                subjectName,
                recordedById,
                recordedByName,
                header.getRecordedAt(),
                records
        );
    }

    public ApiResponse getTimetableAttendanceOverview(Long academicYearId, Long classId, Long classSectionSubjectId, LocalDate date) {
        if (date == null) {
            throw new AttendanceException(400, "Date is required");
        }
        if (academicYearId == null) {
            throw new AttendanceException(400, "Academic Year ID is required");
        }
        if (classId == null) {
            throw new AttendanceException(400, "Class ID is required");
        }
        if (classSectionSubjectId == null) {
            throw new AttendanceException(400, "Class Section Subject ID is required");
        }

        // Get day of week parsing using Asia/Kolkata timezone
        java.time.ZoneId zoneId = java.time.ZoneId.of("Asia/Kolkata");
        java.time.DayOfWeek dayOfWeek = date.atStartOfDay(zoneId).getDayOfWeek();

        // Verify class and subject exist
        SchoolClass schoolClass = schoolClassRepository.findById(classId)
                .orElseThrow(() -> new AttendanceException(404, "School class not found"));

        ClassSectionSubject css = classSectionSubjectRepository.findById(classSectionSubjectId)
                .orElseThrow(() -> new AttendanceException(404, "Class Section Subject not found"));

        // Verify academic year matches
        if (!css.getAcademicYear().getId().equals(academicYearId)) {
            throw new AttendanceException(400, "Academic year does not match class section subject mapping");
        }

        // Verify read permission and resolve editable flag
        User loggedInUser = getLoggedInUser();
        boolean isEditable = true; // Admins always allowed to write
        if (loggedInUser.getRole() == com.vidhyardhi.backend.enums.Role.Teacher) {
            List<Teacher> teachers = teacherRepository.findAllByUserIdOrId(loggedInUser.getId());
            if (teachers.isEmpty()) {
                throw new AttendanceException(403, "Access Denied: Teacher profile not found");
            }
            
            // Check if teacher has profile in the target academic year
            boolean hasProfileInYear = false;
            for (Teacher t : teachers) {
                if (t.getAcademicYear() != null && t.getAcademicYear().getId().equals(css.getAcademicYear().getId())) {
                    hasProfileInYear = true;
                    break;
                }
            }
            if (!hasProfileInYear) {
                String yearString = "the target academic year";
                if (css.getAcademicYear().getFromTimestamp() != null && css.getAcademicYear().getToTimestamp() != null) {
                    yearString = css.getAcademicYear().getFromTimestamp().getYear() + "-" + css.getAcademicYear().getToTimestamp().getYear();
                }
                throw new AttendanceException(403, "Access Denied: You have not been promoted to the Academic Year " + yearString + " yet. Please contact the administrator.");
            }
            
            boolean isClassTeacher = false;
            for (Teacher t : teachers) {
                if (schoolClass.getClassTeacher() != null && schoolClass.getClassTeacher().getId().equals(t.getId())) {
                    isClassTeacher = true;
                    break;
                }
            }
            
            boolean isSubjectTeacher = isAssignedSubjectTeacher(loggedInUser, css);
            
            boolean isTimetableTeacher = false;
            if (date != null) {
                List<TimetableSlot> slots = timetableSlotRepository.findByClassAndDayAndClassSectionSubject(classId, dayOfWeek, css.getId());
                for (TimetableSlot slot : slots) {
                    if (slot.getTeacher() != null) {
                        for (Teacher t : teachers) {
                            if (slot.getTeacher().getId().equals(t.getId())) {
                                isTimetableTeacher = true;
                                break;
                            }
                        }
                    }
                    if (isTimetableTeacher) break;
                }
            }
            
            if (!isClassTeacher && !isSubjectTeacher && !isTimetableTeacher) {
                throw new AttendanceException(403, "Access Denied: You are not authorized to view the attendance for this subject/class.");
            }
            
            isEditable = isSubjectTeacher || isTimetableTeacher;
        }

        // Fetch TimetableSlots scheduled for this class, day, and subject
        List<TimetableSlot> slots = timetableSlotRepository.findByClassAndDayAndClassSectionSubject(classId, dayOfWeek, classSectionSubjectId);

        if (slots.isEmpty()) {
            return new ApiResponse(200, "no period exist");
        }

        List<PeriodAttendanceDto> periodAttendanceDtos = new ArrayList<>();

        for (TimetableSlot slot : slots) {
            TimePeriod period = slot.getTimePeriod();
            ClassSection section = slot.getClassSection();

            // Fetch students enrolled in this class & section
            List<Student> students;
            if (section != null) {
                students = studentRepository.findAllBySchoolClassIdAndClassSectionId(classId, section.getId());
            } else {
                students = studentRepository.findAllBySchoolClassId(classId);
            }

            // Check if attendance is already recorded for this period & date
            List<Attendance> existingHeaders = attendanceRepository
                    .findBySchoolClassIdAndClassSectionIdAndTimePeriodIdAndDate(
                            classId,
                            section != null ? section.getId() : null,
                            period.getId(),
                            date
                    );

            Long attendanceId = null;
            boolean isRecorded = false;
            Map<Long, StudentAttendance> detailMap = new java.util.HashMap<>();

            if (!existingHeaders.isEmpty()) {
                Attendance header = existingHeaders.get(0);
                attendanceId = header.getId();
                isRecorded = true;
                List<StudentAttendance> details = studentAttendanceRepository.findByAttendanceId(header.getId());
                for (StudentAttendance d : details) {
                    if (d.getStudent() != null) {
                        detailMap.put(d.getStudent().getId(), d);
                    }
                }
            }

            List<StudentAttendanceInfoDto> studentDtos = new ArrayList<>();
            for (Student s : students) {
                User u = s.getUser();
                String name = "";
                if (u != null) {
                    name = (u.getFirstName() != null ? u.getFirstName() : "") + " " + (u.getLastName() != null ? u.getLastName() : "");
                    name = name.trim();
                }

                Boolean status = null;
                String remarks = null;
                Long studentAttendanceId = null;

                if (isRecorded) {
                    StudentAttendance d = detailMap.get(s.getId());
                    if (d != null) {
                        status = d.getStatus();
                        remarks = d.getRemarks();
                        studentAttendanceId = d.getId();
                    }
                }

                studentDtos.add(new StudentAttendanceInfoDto(
                        s.getId(),
                        studentAttendanceId,
                        s.getRollNo(),
                        name,
                        status,
                        remarks
                ));
            }

            periodAttendanceDtos.add(new PeriodAttendanceDto(
                    period.getId(),
                    period.getPeriodName(),
                    period.getStartTime(),
                    period.getEndTime(),
                    attendanceId,
                    isRecorded,
                    isEditable,
                    studentDtos
            ));
        }

        return new ApiResponse(200, periodAttendanceDtos);
    }

    @Transactional
    public ApiResponse updateStudentAttendanceStatus(UpdateStudentAttendanceRequest request) {
        if (request.getAttendanceId() == null) {
            throw new AttendanceException(400, "Attendance header ID is required");
        }
        if (request.getStudentId() == null) {
            throw new AttendanceException(400, "Student ID is required");
        }
        if (request.getStatus() == null) {
            throw new AttendanceException(400, "Status is required");
        }

        Attendance header = attendanceRepository.findById(request.getAttendanceId())
                .orElseThrow(() -> new AttendanceException(404, "Attendance record not found"));

        // Verify security permissions (only mapped teachers or admins can update attendance)
        verifyAttendanceWritePermission(header.getSchoolClass(), header.getClassSectionSubject(), header.getDate(), header.getTimePeriod());

        StudentAttendance sa = studentAttendanceRepository.findByAttendanceIdAndStudentId(request.getAttendanceId(), request.getStudentId())
                .orElseThrow(() -> new AttendanceException(404, "Student attendance record not found in this session"));

        sa.setStatus(request.getStatus());
        sa.setRemarks(request.getRemarks());
        studentAttendanceRepository.save(sa);

        // Write Audit Log
        User loggedInUser = getLoggedInUser();
        Teacher recorderTeacher = null;
        if (loggedInUser.getRole() == com.vidhyardhi.backend.enums.Role.Teacher) {
            recorderTeacher = teacherRepository.findByUserId(loggedInUser.getId()).orElse(null);
        }

        LogStudentAttendance auditLog = new LogStudentAttendance(
                sa.getStudent(),
                header,
                loggedInUser,
                recorderTeacher,
                request.getStatus(),
                request.getRemarks(),
                LocalDateTime.now(java.time.ZoneId.of("Asia/Kolkata"))
        );
        logStudentAttendanceRepository.save(auditLog);

        return new ApiResponse(200, "Student attendance updated successfully");
    }
}
