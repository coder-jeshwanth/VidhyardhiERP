package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.AdminDashboardResponseDto;
import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.entity.*;
import com.vidhyardhi.backend.enums.Gender;
import com.vidhyardhi.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import com.vidhyardhi.backend.util.JwtUtil;
import com.vidhyardhi.backend.enums.Role;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AdminDashboardService {

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AcademicYearRepository academicYearRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private TeacherRepository teacherRepository;

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private StudentAttendanceRepository studentAttendanceRepository;

    @Autowired
    private MapAssessmentMarksRepository mapAssessmentMarksRepository;

    @Autowired
    private SchoolClassRepository schoolClassRepository;

    @Autowired
    private ClassSectionRepository classSectionRepository;

    @Autowired
    private ClassSectionSubjectRepository classSectionSubjectRepository;

    @Autowired
    private AssessmentRepository assessmentRepository;

    @Autowired
    private MappedAssessmentClassRepository mappedAssessmentClassRepository;

    public ApiResponse getDashboardData(String authHeader) {
        // Enforce Admin role verification
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return new ApiResponse(401, "Access Denied: Missing or invalid Authorization header");
        }
        String token = authHeader.substring(7).trim();
        String tokenRole = jwtUtil.extractRole(token);
        if (!"Admin".equalsIgnoreCase(tokenRole)) {
            return new ApiResponse(403, "Access Denied: Role in token is not Admin");
        }
        String email = jwtUtil.extractUsername(token);
        Optional<User> userOpt = userRepository.findByEmailOrPhoneNumber(email, email);
        if (userOpt.isEmpty()) {
            return new ApiResponse(404, "Access Denied: User not found in database");
        }
        User user = userOpt.get();
        if (user.getRole() != Role.Admin) {
            return new ApiResponse(403, "Access Denied: User role in database is not Admin");
        }
        if (Boolean.TRUE.equals(user.getIsDeleted())) {
            return new ApiResponse(403, "Access Denied: User account has been deleted");
        }
        if (Boolean.FALSE.equals(user.getIsActive())) {
            return new ApiResponse(403, "Access Denied: User account is inactive");
        }

        // 1. Resolve Academic Year using local system date & time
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

        // 2. Overview Demographic Stats
        // Students Split
        List<Student> studentsList = studentRepository.findByAcademicYearIdAndUserNotDeleted(ayId);
        List<Gender> studentGenders = studentsList.stream()
                .map(s -> s.getUser() != null ? s.getUser().getGender() : null)
                .filter(Objects::nonNull)
                .collect(Collectors.toList());
        AdminDashboardResponseDto.DemographicSplit studentSplit = calculateDemographicSplit(studentGenders);

        // Faculty Split
        List<Teacher> teachersList = teacherRepository.findByAcademicYearIdAndUserNotDeleted(ayId);
        List<Gender> teacherGenders = teachersList.stream()
                .map(t -> t.getUser() != null ? t.getUser().getGender() : null)
                .filter(Objects::nonNull)
                .collect(Collectors.toList());
        AdminDashboardResponseDto.DemographicSplit facultySplit = calculateDemographicSplit(teacherGenders);

        // Admin Split (Admins are global, not bound to academic year)
        List<Admin> adminsList = adminRepository.findAllNonDeletedAdmins();
        List<Gender> adminGenders = adminsList.stream()
                .map(a -> a.getUser() != null ? a.getUser().getGender() : null)
                .filter(Objects::nonNull)
                .collect(Collectors.toList());
        AdminDashboardResponseDto.DemographicSplit adminSplit = calculateDemographicSplit(adminGenders);

        // 3. Attendance Trend (Mon - Sat)
        List<Object[]> attendanceCounts = studentAttendanceRepository.findAttendanceCountByDateAndStatus(ayId);
        List<AdminDashboardResponseDto.AttendanceTrendDto> attendanceTrend = calculateAttendanceTrend(attendanceCounts);

        // 4. Class-wise Academic Performance
        List<SchoolClass> classes = schoolClassRepository.findByAcademicYearId(ayId);
        List<Object[]> averages = mapAssessmentMarksRepository.findClassAverageMarksByAcademicYear(ayId);
        List<AdminDashboardResponseDto.ClassPerformanceDto> classPerformance = calculateClassPerformance(classes, averages);

        // 5. Examination & Assessment Progress
        List<Assessment> assessments = assessmentRepository.findByAcademicYearIdAndNotDeleted(ayId);
        AdminDashboardResponseDto.AssessmentProgressDto assessmentProgress = calculateAssessmentProgress(assessments);

        // 6. Pending Actions: Student Marks Unentered
        Long pendingMarksCount = calculatePendingMarksCount(ayId, assessments);

        // 6.5. Birthdays of current month (Students and Faculty)
        List<AdminDashboardResponseDto.BirthdayItemDto> birthdayList = new ArrayList<>();
        long todayCount = 0;
        long tomorrowCount = 0;
        long thisWeekCount = 0;

        LocalDate today = LocalDate.now();
        int currentMonth = today.getMonthValue();

        // Load teacher subjects mapping for departments
        List<ClassSectionSubject> cssList = classSectionSubjectRepository.findByAcademicYearIdAndIsActiveTrue(ayId);
        Map<Long, String> teacherDeptMap = new HashMap<>();
        for (ClassSectionSubject css : cssList) {
            if (css.getTeacher() != null && css.getSubject() != null) {
                teacherDeptMap.put(css.getTeacher().getId(), css.getSubject().getSubjectName() + " Dept");
            }
        }

        // Process Students
        for (Student s : studentsList) {
            User u = s.getUser();
            if (u != null && u.getDateOfBirth() != null && u.getDateOfBirth().getMonthValue() == currentMonth) {
                int age = today.getYear() - u.getDateOfBirth().getYear();
                LocalDate birthdayThisYear = u.getDateOfBirth().withYear(today.getYear());
                String status;
                if (birthdayThisYear.isEqual(today)) {
                    status = "Celebrated Today";
                    todayCount++;
                } else if (birthdayThisYear.isEqual(today.plusDays(1))) {
                    status = "Upcoming Tomorrow";
                    tomorrowCount++;
                } else {
                    status = "Upcoming";
                }

                if (isThisWeek(birthdayThisYear, today)) {
                    thisWeekCount++;
                }

                String className = s.getSchoolClass() != null ? s.getSchoolClass().getName() : "Student";
                birthdayList.add(new AdminDashboardResponseDto.BirthdayItemDto(
                        u.getFirstName() + " " + (u.getLastName() != null ? u.getLastName() : ""),
                        "Student",
                        className,
                        u.getDateOfBirth(),
                        age,
                        status
                ));
            }
        }

        // Process Teachers
        for (Teacher t : teachersList) {
            User u = t.getUser();
            if (u != null && u.getDateOfBirth() != null && u.getDateOfBirth().getMonthValue() == currentMonth) {
                int age = today.getYear() - u.getDateOfBirth().getYear();
                LocalDate birthdayThisYear = u.getDateOfBirth().withYear(today.getYear());
                String status;
                if (birthdayThisYear.isEqual(today)) {
                    status = "Celebrated Today";
                    todayCount++;
                } else if (birthdayThisYear.isEqual(today.plusDays(1))) {
                    status = "Upcoming Tomorrow";
                    tomorrowCount++;
                } else {
                    status = "Upcoming";
                }

                if (isThisWeek(birthdayThisYear, today)) {
                    thisWeekCount++;
                }

                String deptName = teacherDeptMap.getOrDefault(t.getId(), "Faculty");
                birthdayList.add(new AdminDashboardResponseDto.BirthdayItemDto(
                        u.getFirstName() + " " + (u.getLastName() != null ? u.getLastName() : ""),
                        "Faculty",
                        deptName,
                        u.getDateOfBirth(),
                        age,
                        status
                ));
            }
        }

        // Sort birthdays by day of month ascending
        birthdayList.sort(Comparator.comparingInt(b -> b.getDateOfBirth().getDayOfMonth()));

        AdminDashboardResponseDto.BirthdaysDto birthdays = new AdminDashboardResponseDto.BirthdaysDto(
                todayCount,
                tomorrowCount,
                thisWeekCount,
                (long) birthdayList.size(),
                birthdayList
        );

        // 7. Assemble and return response
        AdminDashboardResponseDto dashboardResponse = new AdminDashboardResponseDto(
                studentSplit,
                facultySplit,
                adminSplit,
                attendanceTrend,
                classPerformance,
                assessmentProgress,
                pendingMarksCount,
                birthdays
        );

        return new ApiResponse(200, dashboardResponse);
    }

    private AdminDashboardResponseDto.DemographicSplit calculateDemographicSplit(List<Gender> genders) {
        long total = genders.size();
        long male = 0;
        long female = 0;
        long others = 0;

        for (Gender g : genders) {
            if (g == Gender.male) {
                male++;
            } else if (g == Gender.female) {
                female++;
            } else {
                others++;
            }
        }

        double malePercentage = total > 0 ? Math.round((double) male / total * 1000.0) / 10.0 : 0.0;
        double femalePercentage = total > 0 ? Math.round((double) female / total * 1000.0) / 10.0 : 0.0;
        double othersPercentage = total > 0 ? Math.round((double) others / total * 1000.0) / 10.0 : 0.0;

        return new AdminDashboardResponseDto.DemographicSplit(
                total,
                male,
                female,
                others,
                malePercentage,
                femalePercentage,
                othersPercentage
        );
    }

    private List<AdminDashboardResponseDto.AttendanceTrendDto> calculateAttendanceTrend(List<Object[]> counts) {
        String[] weekdays = {"Mon", "Tue", "Wed", "Thu", "Fri", "Sat"};
        Map<String, Long> presentCounts = new HashMap<>();
        Map<String, Long> totalCounts = new HashMap<>();

        for (String day : weekdays) {
            presentCounts.put(day, 0L);
            totalCounts.put(day, 0L);
        }

        boolean hasData = false;
        for (Object[] row : counts) {
            if (row[0] == null || row[1] == null || row[2] == null) {
                continue;
            }
            LocalDate date = (LocalDate) row[0];
            Boolean status = (Boolean) row[1];
            Long count = (Long) row[2];

            String dayName = getShortDayName(date.getDayOfWeek());
            if (presentCounts.containsKey(dayName)) {
                hasData = true;
                totalCounts.put(dayName, totalCounts.get(dayName) + count);
                if (Boolean.TRUE.equals(status)) {
                    presentCounts.put(dayName, presentCounts.get(dayName) + count);
                }
            }
        }

        List<AdminDashboardResponseDto.AttendanceTrendDto> trendList = new ArrayList<>();
        for (String day : weekdays) {
            long total = totalCounts.get(day);
            long present = presentCounts.get(day);
            double presentPct = total > 0 ? Math.round((double) present / total * 1000.0) / 10.0 : 0.0;
            double absentPct = total > 0 ? Math.round((100.0 - presentPct) * 10.0) / 10.0 : 0.0;
            trendList.add(new AdminDashboardResponseDto.AttendanceTrendDto(day, presentPct, absentPct));
        }

        return trendList;
    }

    private String getShortDayName(java.time.DayOfWeek dayOfWeek) {
        switch (dayOfWeek) {
            case MONDAY: return "Mon";
            case TUESDAY: return "Tue";
            case WEDNESDAY: return "Wed";
            case THURSDAY: return "Thu";
            case FRIDAY: return "Fri";
            case SATURDAY: return "Sat";
            default: return "Sun";
        }
    }

    private List<AdminDashboardResponseDto.ClassPerformanceDto> calculateClassPerformance(
            List<SchoolClass> classes, List<Object[]> averages) {

        Map<Long, Double[]> classMarksMap = new HashMap<>(); // classId -> [obtainedSum, maxSum]
        for (Object[] row : averages) {
            if (row[0] == null) continue;
            Long classId = (Long) row[0];
            Double obtainedSum = row[1] != null ? ((Number) row[1]).doubleValue() : 0.0;
            Double maxSum = row[2] != null ? ((Number) row[2]).doubleValue() : 0.0;
            classMarksMap.put(classId, new Double[]{obtainedSum, maxSum});
        }

        List<AdminDashboardResponseDto.ClassPerformanceDto> performanceList = new ArrayList<>();
        for (SchoolClass sc : classes) {
            Double averagePercentage = 0.0;
            Double[] marks = classMarksMap.get(sc.getId());
            if (marks != null && marks[1] > 0) {
                averagePercentage = (marks[0] / marks[1]) * 100.0;
                averagePercentage = Math.round(averagePercentage * 10.0) / 10.0;
            }
            String status = averagePercentage >= 80.0 ? "Above Target" : "Needs Improvement";
            performanceList.add(new AdminDashboardResponseDto.ClassPerformanceDto(
                    sc.getId(),
                    sc.getName(),
                    averagePercentage,
                    status
            ));
        }

        // Sort by class name / ID for clean listing
        performanceList.sort(Comparator.comparing(AdminDashboardResponseDto.ClassPerformanceDto::getClassName));
        return performanceList;
    }

    private AdminDashboardResponseDto.AssessmentProgressDto calculateAssessmentProgress(List<Assessment> assessments) {
        long total = assessments.size();
        long completed = 0;
        long ongoing = 0;
        long upcoming = 0;

        LocalDate now = LocalDate.now();

        for (Assessment a : assessments) {
            LocalDate start = a.getStartDate();
            LocalDate end = a.getEndDate();

            if (start == null || end == null) {
                ongoing++; // fallback if dates are unassigned
                continue;
            }

            if (end.isBefore(now)) {
                completed++;
            } else if (start.isAfter(now)) {
                upcoming++;
            } else {
                ongoing++;
            }
        }

        double completedPct = total > 0 ? Math.round((double) completed / total * 1000.0) / 10.0 : 0.0;
        double ongoingPct = total > 0 ? Math.round((double) ongoing / total * 1000.0) / 10.0 : 0.0;
        double upcomingPct = total > 0 ? Math.round((100.0 - completedPct - ongoingPct) * 10.0) / 10.0 : 0.0;
        if (upcomingPct < 0.0) upcomingPct = 0.0;

        return new AdminDashboardResponseDto.AssessmentProgressDto(
                total,
                completed,
                ongoing,
                upcoming,
                completedPct,
                ongoingPct,
                upcomingPct
        );
    }

    private Long calculatePendingMarksCount(Long academicYearId, List<Assessment> assessments) {
        if (assessments.isEmpty()) {
            return 0L;
        }

        // Fetch mappings of assessment -> class
        List<MappedAssessmentClass> mappedClasses = mappedAssessmentClassRepository.findMappedClassesByAcademicYearId(academicYearId);
        Map<Long, List<Long>> assessmentClassesMap = new HashMap<>();
        for (MappedAssessmentClass mac : mappedClasses) {
            if (mac.getAssessment() != null && mac.getSchoolClass() != null) {
                assessmentClassesMap.computeIfAbsent(mac.getAssessment().getId(), k -> new ArrayList<>())
                        .add(mac.getSchoolClass().getId());
            }
        }

        // Fetch students counts per section
        List<Object[]> studentCounts = studentRepository.countStudentsPerSectionByAcademicYear(academicYearId);
        Map<Long, Long> studentsPerSection = new HashMap<>();
        for (Object[] row : studentCounts) {
            if (row[0] != null) {
                studentsPerSection.put((Long) row[0], (Long) row[1]);
            }
        }

        // Fetch subjects counts per section
        List<Object[]> subjectCounts = classSectionSubjectRepository.countSubjectsPerSectionByAcademicYear(academicYearId);
        Map<Long, Long> subjectsPerSection = new HashMap<>();
        for (Object[] row : subjectCounts) {
            if (row[0] != null) {
                subjectsPerSection.put((Long) row[0], (Long) row[1]);
            }
        }

        // Fetch actual marks entered counts grouped by assessment & section
        List<Object[]> actualMarksCounts = mapAssessmentMarksRepository.countActualMarksPerAssessmentAndSectionByAcademicYear(academicYearId);
        Map<String, Long> actualMarksMap = new HashMap<>();
        for (Object[] row : actualMarksCounts) {
            if (row[0] != null && row[1] != null) {
                actualMarksMap.put(row[0] + "_" + row[1], (Long) row[2]);
            }
        }

        // Fetch active sections grouped by class
        List<ClassSection> sectionsList = classSectionRepository.findByIsActiveTrue();
        Map<Long, List<ClassSection>> classSectionsMap = new HashMap<>();
        for (ClassSection cs : sectionsList) {
            if (cs.getSchoolClass() != null) {
                classSectionsMap.computeIfAbsent(cs.getSchoolClass().getId(), k -> new ArrayList<>()).add(cs);
            }
        }

        long pendingMarksCount = 0;
        for (Assessment assessment : assessments) {
            Long assessmentId = assessment.getId();
            List<Long> mappedClassIds = assessmentClassesMap.getOrDefault(assessmentId, Collections.emptyList());
            for (Long classId : mappedClassIds) {
                List<ClassSection> sections = classSectionsMap.getOrDefault(classId, Collections.emptyList());
                for (ClassSection section : sections) {
                    Long sectionId = section.getId();
                    long studentsCount = studentsPerSection.getOrDefault(sectionId, 0L);
                    long subjectsCount = subjectsPerSection.getOrDefault(sectionId, 0L);
                    long expected = studentsCount * subjectsCount;
                    long actual = actualMarksMap.getOrDefault(assessmentId + "_" + sectionId, 0L);
                    long unentered = Math.max(0L, expected - actual);
                    pendingMarksCount += unentered;
                }
            }
        }

        return pendingMarksCount;
    }

    private boolean isThisWeek(LocalDate birthdayThisYear, LocalDate today) {
        LocalDate startOfWeek = today.with(java.time.temporal.TemporalAdjusters.previousOrSame(java.time.DayOfWeek.MONDAY));
        LocalDate endOfWeek = today.with(java.time.temporal.TemporalAdjusters.nextOrSame(java.time.DayOfWeek.SUNDAY));
        return !birthdayThisYear.isBefore(startOfWeek) && !birthdayThisYear.isAfter(endOfWeek);
    }
}
