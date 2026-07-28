package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.*;
import com.vidhyardhi.backend.entity.*;
import com.vidhyardhi.backend.enums.AttendanceStatus;
import com.vidhyardhi.backend.exceptions.AssessmentException;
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

    private User getLoggedInUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getName())) {
            throw new AssessmentException(401, "User is not authenticated");
        }
        String identifier = auth.getName();
        return userRepository.findByEmailOrPhoneNumber(identifier, identifier)
                .orElseThrow(() -> new AssessmentException(404, "Authenticated user not found in the database"));
    }

    private void verifyAttendanceWritePermission(SchoolClass schoolClass, ClassSectionSubject css) {
        User user = getLoggedInUser();

        // 1. Admin role always allowed
        if (user.getRole() == com.vidhyardhi.backend.enums.Role.Admin) {
            return;
        }

        // 2. Only Teachers can record/edit attendance
        if (user.getRole() != com.vidhyardhi.backend.enums.Role.Teacher) {
            throw new AssessmentException(403, "Access Denied: Only teachers or admins can record attendance");
        }

        // 3. Find Teacher entity linked to user
        Teacher teacher = teacherRepository.findByUserIdOrId(user.getId())
                .orElseThrow(() -> new AssessmentException(403, "Access Denied: Teacher profile not found"));


        // 4. Verify class teacher ownership
        boolean isClassTeacher = schoolClass.getClassTeacher() != null && 
                                 schoolClass.getClassTeacher().getId().equals(teacher.getId());

        // 5. Verify subject teacher ownership
        boolean isSubjectTeacher = css != null && css.getTeacher() != null && 
                                   css.getTeacher().getId().equals(teacher.getId());

        if (!isClassTeacher && !isSubjectTeacher) {
            throw new AssessmentException(403, "Access Denied: You are not the assigned Class Teacher or Subject Teacher for this session");
        }
    }

    @Transactional
    public ApiResponse recordAttendance(AttendanceRequest request) {
        if (request.getDate() == null) {
            throw new AssessmentException(400, "Attendance date is required");
        }

        SchoolClass schoolClass = schoolClassRepository.findById(request.getSchoolClassId())
                .orElseThrow(() -> new AssessmentException(404, "School class not found"));

        ClassSection classSection = null;
        if (request.getClassSectionId() != null) {
            classSection = classSectionRepository.findById(request.getClassSectionId())
                    .orElseThrow(() -> new AssessmentException(404, "Class section not found"));
        }

        TimePeriod period = timePeriodRepository.findById(request.getTimePeriodId())
                .orElseThrow(() -> new AssessmentException(404, "Time period not found"));

        ClassSectionSubject css = null;
        if (request.getClassSectionSubjectId() != null) {
            css = classSectionSubjectRepository.findById(request.getClassSectionSubjectId())
                    .orElseThrow(() -> new AssessmentException(404, "ClassSectionSubject not found"));
        }

        // Verify Security Permissions
        verifyAttendanceWritePermission(schoolClass, css);

        // Check if attendance already recorded for this combination
        List<Attendance> existing = attendanceRepository
                .findBySchoolClassIdAndClassSectionIdAndTimePeriodIdAndDate(
                        schoolClass.getId(),
                        request.getClassSectionId(),
                        period.getId(),
                        request.getDate()
                );

        if (!existing.isEmpty()) {
            throw new AssessmentException(400, "Attendance already recorded for this class, period and date. Use update endpoint instead.");
        }

        User loggedInUser = getLoggedInUser();

        Attendance attendance = new Attendance(
                request.getDate(),
                schoolClass,
                classSection,
                period,
                css,
                loggedInUser,
                LocalDateTime.now()
        );
        // Validate request records first
        if (request.getRecords() != null) {
            for (AttendanceRequest.StudentAttendanceRecord record : request.getRecords()) {
                Student student = studentRepository.findById(record.getStudentId())
                        .orElseThrow(() -> new AssessmentException(404, "Student not found with ID: " + record.getStudentId()));

                // Validate student belongs to class
                if (student.getSchoolClass() == null || !student.getSchoolClass().getId().equals(schoolClass.getId())) {
                    throw new AssessmentException(400, "Student with ID " + student.getId() + " does not belong to class: " + schoolClass.getId());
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

        // Create an attendance record for EVERY student in the class (defaulting to Present / 1)
        for (Student student : classStudents) {
            AttendanceRequest.StudentAttendanceRecord requestRecord = requestRecords.get(student.getId());

            Boolean status = true;
            String remarks = null;

            if (requestRecord != null) {
                status = requestRecord.getStatusAsBoolean();
                remarks = requestRecord.getRemarks();
            }

            StudentAttendance detail = new StudentAttendance(
                    attendance,
                    student,
                    status,
                    remarks
            );
            studentAttendanceRepository.save(detail);
        }

        return new ApiResponse(200, "Attendance recorded successfully");
    }

    @Transactional
    public ApiResponse updateAttendance(Long id, AttendanceRequest request) {
        Attendance attendance = attendanceRepository.findById(id)
                .orElseThrow(() -> new AssessmentException(404, "Attendance record not found"));

        // Verify Security Permissions on existing record context
        verifyAttendanceWritePermission(attendance.getSchoolClass(), attendance.getClassSectionSubject());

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
                    throw new AssessmentException(400, "Student with ID " + r.getStudentId() + " is not registered in this attendance session. Only enrolled class students can be updated.");
                }

                // Validate student belongs to class
                Student student = detail.getStudent();
                if (student.getSchoolClass() == null || !student.getSchoolClass().getId().equals(attendance.getSchoolClass().getId())) {
                    throw new AssessmentException(400, "Student with ID " + student.getId() + " does not belong to class: " + attendance.getSchoolClass().getId());
                }

                if (r.getStatusAsBoolean() != null) {
                    detail.setStatus(r.getStatusAsBoolean());
                }
                detail.setRemarks(r.getRemarks());
                studentAttendanceRepository.save(detail);
            }
        }

        return new ApiResponse(200, "Attendance updated successfully");
    }

    public ApiResponse getHistory(Long classId, LocalDate date) {
        List<Attendance> headers = attendanceRepository.findBySchoolClassIdAndDate(classId, date);

        List<AttendanceResponseDto> dtos = headers.stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());

        return new ApiResponse(200, dtos);
    }

    public ApiResponse getOverview(LocalDate date) {
        if (date == null) {
            date = LocalDate.now();
        }

        List<SchoolClass> classes = schoolClassRepository.findAll();
        List<Student> allStudents = studentRepository.findAllNonDeletedStudents();

        List<Attendance> dayHeaders = attendanceRepository.findByDate(date);
        List<StudentAttendance> dayDetails = new ArrayList<>();
        for (Attendance h : dayHeaders) {
            dayDetails.addAll(studentAttendanceRepository.findByAttendanceId(h.getId()));
        }

        // Map details by student
        Map<Long, List<StudentAttendance>> studentRecords = dayDetails.stream()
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

            for (Student s : classStudents) {
                List<StudentAttendance> records = studentRecords.getOrDefault(s.getId(), Collections.emptyList());
                if (records.isEmpty()) {
                    // Default to Present if no records taken yet for the day
                    classPresent++;
                } else {
                    // If marked absent in any period, consider absent for the day overall
                    boolean hasBeenAbsent = records.stream()
                            .anyMatch(r -> Boolean.FALSE.equals(r.getStatus()));
                    if (hasBeenAbsent) {
                        classAbsent++;
                    } else {
                        classPresent++;
                    }
                }
            }

            double classPercentage = classTotal > 0 ? ((double) classPresent / classTotal) * 100 : 100.0;
            // Round to nearest integer or double
            classPercentage = Math.round(classPercentage * 10.0) / 10.0;

            classOverviewList.add(new AttendanceOverviewDto.ClassOverview(
                    sc.getId(),
                    sc.getName(),
                    classTotal,
                    classPresent,
                    classAbsent,
                    classPercentage
            ));

            totalSchoolStudents += classTotal;
            totalSchoolPresent += classPresent;
            totalSchoolAbsent += classAbsent;
        }

        double schoolPercentage = totalSchoolStudents > 0 ? ((double) totalSchoolPresent / totalSchoolStudents) * 100 : 100.0;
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
                            Boolean.TRUE.equals(d.getStatus()) ? AttendanceStatus.Present : AttendanceStatus.Absent,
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
}
