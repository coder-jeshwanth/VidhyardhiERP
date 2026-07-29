package com.vidhyardhi.backend.service;

import com.vidhyardhi.backend.dto.ApiResponse;
import com.vidhyardhi.backend.dto.TimePeriodRequest;
import com.vidhyardhi.backend.dto.TimetableGridResponseDto;
import com.vidhyardhi.backend.dto.TimetableSlotRequest;
import com.vidhyardhi.backend.entity.*;
import com.vidhyardhi.backend.exceptions.AssessmentException;
import com.vidhyardhi.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class TimetableService {

    @Autowired
    private TimePeriodRepository timePeriodRepository;

    @Autowired
    private TimetableSlotRepository timetableSlotRepository;

    @Autowired
    private SchoolClassRepository schoolClassRepository;

    @Autowired
    private ClassSectionRepository classSectionRepository;

    @Autowired
    private AcademicYearRepository academicYearRepository;

    @Autowired
    private ClassSectionSubjectRepository classSectionSubjectRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    @Autowired
    private TeacherSubjectMappingRepository teacherSubjectMappingRepository;

    @Autowired
    private TeacherRepository teacherRepository;

    @Transactional
    public ApiResponse createTimePeriod(TimePeriodRequest request) {
        AcademicYear academicYear = academicYearRepository.findById(request.getAcademicYearId())
                .orElseThrow(() -> new AssessmentException(404, "Academic year not found"));

        SchoolClass schoolClass = schoolClassRepository.findById(request.getSchoolClassId())
                .orElseThrow(() -> new AssessmentException(404, "School class not found"));

        if (request.getPeriodName() == null || request.getPeriodName().trim().isEmpty()) {
            throw new AssessmentException(400, "Period name is required");
        }

        if (request.getStartTime() == null || request.getEndTime() == null) {
            throw new AssessmentException(400, "Start time and end time are required");
        }

        if (request.getStartTime().isAfter(request.getEndTime())) {
            throw new AssessmentException(400, "Start time must be before end time");
        }

        TimePeriod period = new TimePeriod(
                academicYear,
                schoolClass,
                request.getPeriodName().trim(),
                request.getStartTime(),
                request.getEndTime(),
                request.getIsBreak(),
                request.getSequenceOrder() != null ? request.getSequenceOrder() : 0
        );

        timePeriodRepository.save(period);
        return new ApiResponse(200, "Time period created successfully");
    }

    @Transactional
    public ApiResponse updateTimePeriod(Long id, TimePeriodRequest request) {
        TimePeriod period = timePeriodRepository.findById(id)
                .orElseThrow(() -> new AssessmentException(404, "Time period not found"));

        if (request.getPeriodName() != null && !request.getPeriodName().trim().isEmpty()) {
            period.setPeriodName(request.getPeriodName().trim());
        }

        if (request.getStartTime() != null) {
            period.setStartTime(request.getStartTime());
        }

        if (request.getEndTime() != null) {
            period.setEndTime(request.getEndTime());
        }

        if (period.getStartTime().isAfter(period.getEndTime())) {
            throw new AssessmentException(400, "Start time must be before end time");
        }

        if (request.getIsBreak() != null) {
            period.setIsBreak(request.getIsBreak());
        }

        if (request.getSequenceOrder() != null) {
            period.setSequenceOrder(request.getSequenceOrder());
        }

        if (request.getAcademicYearId() != null) {
            AcademicYear academicYear = academicYearRepository.findById(request.getAcademicYearId())
                    .orElseThrow(() -> new AssessmentException(404, "Academic year not found"));
            period.setAcademicYear(academicYear);
        }

        if (request.getSchoolClassId() != null) {
            SchoolClass schoolClass = schoolClassRepository.findById(request.getSchoolClassId())
                    .orElseThrow(() -> new AssessmentException(404, "School class not found"));
            period.setSchoolClass(schoolClass);
        }

        timePeriodRepository.save(period);
        return new ApiResponse(200, "Time period updated successfully");
    }

    @Transactional
    public ApiResponse deleteTimePeriod(Long id) {
        TimePeriod period = timePeriodRepository.findById(id)
                .orElseThrow(() -> new AssessmentException(404, "Time period not found"));

        // Delete all slots tied to this period to maintain database integrity
        List<TimetableSlot> slots = timetableSlotRepository.findAll().stream()
                .filter(s -> s.getTimePeriod().getId().equals(id))
                .collect(Collectors.toList());
        timetableSlotRepository.deleteAll(slots);

        timePeriodRepository.delete(period);
        return new ApiResponse(200, "Time period deleted successfully");
    }

    @Transactional
    public ApiResponse assignSlot(TimetableSlotRequest request) {
        SchoolClass schoolClass = schoolClassRepository.findById(request.getSchoolClassId())
                .orElseThrow(() -> new AssessmentException(404, "School class not found"));

        ClassSection classSection = null;
        if (request.getClassSectionId() != null) {
            classSection = classSectionRepository.findById(request.getClassSectionId())
                    .orElseThrow(() -> new AssessmentException(404, "Class section not found"));
        }

        TimePeriod period = timePeriodRepository.findById(request.getTimePeriodId())
                .orElseThrow(() -> new AssessmentException(404, "Time period not found"));

        if (!period.getSchoolClass().getId().equals(schoolClass.getId())) {
            throw new AssessmentException(400, "Time period does not belong to the selected class");
        }

        if (request.getDayOfWeek() == null) {
            throw new AssessmentException(400, "Day of week is required");
        }

        Teacher assignedTeacher = null;
        if (request.getTeacherId() != null) {
            assignedTeacher = teacherRepository.findById(request.getTeacherId()).orElse(null);
        }

        ClassSectionSubject css = null;
        if (request.getClassSectionSubjectId() != null) {
            Long subOrCssId = request.getClassSectionSubjectId();
            Optional<ClassSectionSubject> optionalCss = classSectionSubjectRepository.findById(subOrCssId);

            if (optionalCss.isPresent()) {
                css = optionalCss.get();
            } else {
                Subject subject = subjectRepository.findById(subOrCssId)
                        .orElseThrow(() -> new AssessmentException(404, "Subject or ClassSectionSubject not found"));

                List<ClassSectionSubject> existingMappings;
                if (classSection != null) {
                    existingMappings = classSectionSubjectRepository.findByClassSection(classSection);
                } else {
                    existingMappings = classSectionSubjectRepository.findBySchoolClassId(schoolClass.getId());
                }

                Optional<ClassSectionSubject> match = existingMappings.stream()
                        .filter(m -> m.getSubject() != null && m.getSubject().getId().equals(subject.getId()))
                        .findFirst();

                if (match.isPresent()) {
                    css = match.get();
                } else {
                    css = new ClassSectionSubject(
                            classSection,
                            schoolClass,
                            schoolClass.getAcademicYear(),
                            subject,
                            assignedTeacher,
                            true
                    );
                    css = classSectionSubjectRepository.save(css);
                }
            }
        }

        Optional<TimetableSlot> existing = timetableSlotRepository
                .findByClassSectionPeriodAndDay(schoolClass.getId(), request.getClassSectionId(), period.getId(), request.getDayOfWeek());

        TimetableSlot slot;
        if (existing.isPresent()) {
            slot = existing.get();
            slot.setClassSectionSubject(css);
            slot.setTeacher(assignedTeacher);
        } else {
            slot = new TimetableSlot(schoolClass, classSection, period, request.getDayOfWeek(), css, assignedTeacher);
        }

        timetableSlotRepository.save(slot);
        return new ApiResponse(200, "Timetable slot assigned successfully");
    }

    @Transactional
    public ApiResponse deleteSlot(Long id) {
        TimetableSlot slot = timetableSlotRepository.findById(id)
                .orElseThrow(() -> new AssessmentException(404, "Timetable slot not found"));
        timetableSlotRepository.delete(slot);
        return new ApiResponse(200, "Timetable slot cleared successfully");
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

    public ApiResponse getGrid(Long classId, Long sectionId) {
        SchoolClass schoolClass = schoolClassRepository.findById(classId)
                .orElseThrow(() -> new AssessmentException(404, "School class not found"));

        String className = schoolClass.getName();
        String sectionName = null;
        if (sectionId != null) {
            ClassSection cs = classSectionRepository.findById(sectionId)
                    .orElseThrow(() -> new AssessmentException(404, "Class section not found"));
            sectionName = cs.getSectionName();
        }

        List<TimePeriod> periods = timePeriodRepository.findBySchoolClassIdOrderBySequenceOrderAsc(classId);
        periods.sort((p1, p2) -> {
            if (p1.getStartTime() != null && p2.getStartTime() != null) {
                return p1.getStartTime().compareTo(p2.getStartTime());
            }
            if (p1.getSequenceOrder() != null && p2.getSequenceOrder() != null) {
                return p1.getSequenceOrder().compareTo(p2.getSequenceOrder());
            }
            return p1.getId().compareTo(p2.getId());
        });
        List<TimetableSlot> slots = timetableSlotRepository.findByClassAndOptionalSection(classId, sectionId);

        // Map slots by period_id and day
        Map<Long, Map<DayOfWeek, TimetableSlot>> slotMap = new HashMap<>();
        for (TimetableSlot slot : slots) {
            if (slot.getTimePeriod() != null) {
                Long pId = slot.getTimePeriod().getId();
                slotMap.putIfAbsent(pId, new HashMap<>());
                slotMap.get(pId).put(slot.getDayOfWeek(), slot);
            }
        }

        List<TimetableGridResponseDto.PeriodRow> rows = new ArrayList<>();
        for (TimePeriod p : periods) {
            Map<DayOfWeek, TimetableGridResponseDto.SlotDetail> daysMap = new HashMap<>();
            Map<DayOfWeek, TimetableSlot> periodSlots = slotMap.getOrDefault(p.getId(), Collections.emptyMap());

            for (DayOfWeek day : DayOfWeek.values()) {
                TimetableSlot s = periodSlots.get(day);
                if (s != null) {
                    Long slotId = s.getId();
                    Long cssId = s.getClassSectionSubject() != null ? s.getClassSectionSubject().getId() : null;
                    Long subjectId = null;
                    String subjectName = null;
                    Long teacherId = null;
                    String teacherName = null;

                    if (s.getClassSectionSubject() != null && s.getClassSectionSubject().getSubject() != null) {
                        subjectId = s.getClassSectionSubject().getSubject().getId();
                        subjectName = s.getClassSectionSubject().getSubject().getSubjectName();
                    }

                    Teacher t = resolveTeacherForSlot(s, classId);

                    if (t != null) {
                        Teacher fullTeacher = teacherRepository.findById(t.getId()).orElse(t);
                        teacherId = fullTeacher.getId();
                        if (fullTeacher.getUser() != null) {
                            User u = fullTeacher.getUser();
                            String fn = u.getFirstName() != null ? u.getFirstName().trim() : "";
                            String ln = u.getLastName() != null ? u.getLastName().trim() : "";
                            teacherName = (fn + " " + ln).trim();
                            if (teacherName.isEmpty()) {
                                teacherName = u.getEmail() != null ? u.getEmail() : ("Teacher #" + fullTeacher.getId());
                            }
                        } else {
                            teacherName = "Teacher #" + fullTeacher.getId();
                        }
                    }

                    daysMap.put(day, new TimetableGridResponseDto.SlotDetail(slotId, cssId, subjectId, subjectName, teacherId, teacherName));
                }
            }

            rows.add(new TimetableGridResponseDto.PeriodRow(
                    p.getId(),
                    p.getPeriodName(),
                    p.getStartTime(),
                    p.getEndTime(),
                    p.getIsBreak(),
                    p.getSequenceOrder(),
                    daysMap
            ));
        }

        TimetableGridResponseDto grid = new TimetableGridResponseDto(
                classId,
                className,
                sectionId,
                sectionName,
                rows
        );

        return new ApiResponse(200, grid);
    }
}
