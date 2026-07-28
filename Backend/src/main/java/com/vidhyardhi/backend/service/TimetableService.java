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

        ClassSectionSubject css = null;
        if (request.getClassSectionSubjectId() != null) {
            Long reqId = request.getClassSectionSubjectId();
            css = classSectionSubjectRepository.findById(reqId).orElse(null);

            if (css == null) {
                List<ClassSectionSubject> classSubjects = classSectionSubjectRepository.findBySchoolClassId(schoolClass.getId());
                for (ClassSectionSubject candidate : classSubjects) {
                    if (candidate.getSubject() != null && candidate.getSubject().getId().equals(reqId)) {
                        css = candidate;
                        break;
                    }
                }
            }

            if (css == null) {
                Optional<Subject> subOpt = subjectRepository.findById(reqId);
                if (subOpt.isPresent()) {
                    css = new ClassSectionSubject();
                    css.setSchoolClass(schoolClass);
                    css.setSubject(subOpt.get());
                    css.setIsActive(true);
                    css = classSectionSubjectRepository.save(css);
                } else if (!classSectionSubjectRepository.findBySchoolClassId(schoolClass.getId()).isEmpty()) {
                    css = classSectionSubjectRepository.findBySchoolClassId(schoolClass.getId()).get(0);
                } else {
                    throw new AssessmentException(404, "ClassSectionSubject not found for ID: " + reqId);
                }
            }
        }

        // Find existing slot or create new
        Optional<TimetableSlot> existing = timetableSlotRepository
                .findByClassSectionPeriodAndDay(schoolClass.getId(), request.getClassSectionId(), period.getId(), request.getDayOfWeek());

        TimetableSlot slot;
        if (existing.isPresent()) {
            slot = existing.get();
            slot.setClassSectionSubject(css);
        } else {
            slot = new TimetableSlot(schoolClass, classSection, period, request.getDayOfWeek(), css);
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

        List<TimePeriod> periods = timePeriodRepository.findBySchoolClassIdOrderByStartTimeAsc(classId);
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

                    if (s.getClassSectionSubject() != null) {
                        ClassSectionSubject css = s.getClassSectionSubject();
                        if (css.getSubject() != null) {
                            subjectId = css.getSubject().getId();
                            subjectName = css.getSubject().getSubjectName();
                        }

                        Teacher t = null;

                        // 1. Query teacher_subject_mapping directly for css.getId()
                        List<TeacherSubjectMapping> tsmList = teacherSubjectMappingRepository.findByClassSectionSubjectId(css.getId());
                        if (tsmList != null && !tsmList.isEmpty()) {
                            for (TeacherSubjectMapping tsm : tsmList) {
                                if (tsm.getTeacher() != null) {
                                    t = tsm.getTeacher();
                                    break;
                                }
                            }
                        }

                        // 2. Query all ClassSectionSubjects matching (schoolClass.getId(), subjectId)
                        if (t == null && subjectId != null && schoolClass != null) {
                            List<ClassSectionSubject> allCss = classSectionSubjectRepository.findBySchoolClassId(schoolClass.getId());
                            List<ClassSectionSubject> matchingCss = new ArrayList<>();
                            for (ClassSectionSubject c : allCss) {
                                if (c.getSubject() != null && c.getSubject().getId().equals(subjectId)) {
                                    matchingCss.add(c);
                                }
                            }
                            if (!matchingCss.isEmpty()) {
                                List<TeacherSubjectMapping> allTsm = teacherSubjectMappingRepository.findByClassSectionSubjectIn(matchingCss);
                                if (allTsm != null && !allTsm.isEmpty()) {
                                    for (TeacherSubjectMapping tsm : allTsm) {
                                        if (tsm.getTeacher() != null) {
                                            t = tsm.getTeacher();
                                            break;
                                        }
                                    }
                                }
                                if (t == null) {
                                    for (ClassSectionSubject c : matchingCss) {
                                        if (c.getTeacher() != null) {
                                            t = c.getTeacher();
                                            break;
                                        }
                                    }
                                }
                            }
                        }

                        // 3. Fallback: check css.getTeacher() directly
                        if (t == null && css.getTeacher() != null) {
                            t = css.getTeacher();
                        }

                        // 4. Extract Teacher ID and Full Name
                        if (t != null) {
                            teacherId = t.getId();
                            if (t.getUser() != null) {
                                User u = t.getUser();
                                String fName = u.getFirstName() != null ? u.getFirstName().trim() : "";
                                String lName = u.getLastName() != null ? u.getLastName().trim() : "";
                                teacherName = (fName + " " + lName).trim();
                            }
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
