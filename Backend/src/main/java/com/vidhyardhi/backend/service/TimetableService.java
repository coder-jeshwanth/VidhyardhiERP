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

        ClassSectionSubject css = null;
        if (request.getClassSectionSubjectId() != null) {
            css = classSectionSubjectRepository.findById(request.getClassSectionSubjectId())
                    .orElseThrow(() -> new AssessmentException(404, "ClassSectionSubject not found"));
        }

        // Find existing slot or create new
        Teacher assignedTeacher = null;
        if (request.getTeacherId() != null) {
            assignedTeacher = teacherRepository.findById(request.getTeacherId()).orElse(null);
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
                    Teacher t = s.getTeacher(); // 1st priority: use teacher saved directly on the timetable slot

                    if (s.getClassSectionSubject() != null) {
                        ClassSectionSubject css = s.getClassSectionSubject();
                        if (css.getSubject() != null) {
                            subjectId = css.getSubject().getId();
                            subjectName = css.getSubject().getSubjectName();
                        }
                        if (t == null) {
                            t = css.getTeacher();
                        }
                        if (t == null) {
                            List<TeacherSubjectMapping> mappings = teacherSubjectMappingRepository.findByClassSectionSubjectId(css.getId());
                            if (!mappings.isEmpty() && mappings.get(0).getTeacher() != null) {
                                t = mappings.get(0).getTeacher();
                            }
                        }
                    }

                    if (t != null) {
                        Teacher fullTeacher = teacherRepository.findById(t.getId()).orElse(t);
                        teacherId = fullTeacher.getId();
                        if (fullTeacher.getUser() != null) {
                            User u = fullTeacher.getUser();
                            teacherName = ((u.getFirstName() != null ? u.getFirstName() : "") + " " + (u.getLastName() != null ? u.getLastName() : "")).trim();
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
