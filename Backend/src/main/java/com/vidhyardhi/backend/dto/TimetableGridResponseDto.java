package com.vidhyardhi.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

public class TimetableGridResponseDto {

    @JsonProperty("class_id")
    private Long classId;

    @JsonProperty("class_name")
    private String className;

    @JsonProperty("section_id")
    private Long sectionId;

    @JsonProperty("section_name")
    private String sectionName;

    @JsonProperty("periods")
    private List<PeriodRow> periods;

    public TimetableGridResponseDto() {}

    public TimetableGridResponseDto(Long classId, String className, Long sectionId, String sectionName, List<PeriodRow> periods) {
        this.classId = classId;
        this.className = className;
        this.sectionId = sectionId;
        this.sectionName = sectionName;
        this.periods = periods;
    }

    public static class PeriodRow {
        @JsonProperty("period_id")
        private Long periodId;

        @JsonProperty("period_name")
        private String periodName;

        @JsonProperty("start_time")
        private LocalTime startTime;

        @JsonProperty("end_time")
        private LocalTime endTime;

        @JsonProperty("is_break")
        private Boolean isBreak;

        @JsonProperty("sequence_order")
        private Integer sequenceOrder;

        @JsonProperty("days")
        private Map<DayOfWeek, SlotDetail> days;

        public PeriodRow() {}

        public PeriodRow(Long periodId, String periodName, LocalTime startTime, LocalTime endTime, Boolean isBreak, Integer sequenceOrder, Map<DayOfWeek, SlotDetail> days) {
            this.periodId = periodId;
            this.periodName = periodName;
            this.startTime = startTime;
            this.endTime = endTime;
            this.isBreak = isBreak;
            this.sequenceOrder = sequenceOrder;
            this.days = days;
        }

        public Long getPeriodId() { return periodId; }
        public void setPeriodId(Long periodId) { this.periodId = periodId; }

        public String getPeriodName() { return periodName; }
        public void setPeriodName(String periodName) { this.periodName = periodName; }

        public LocalTime getStartTime() { return startTime; }
        public void setStartTime(LocalTime startTime) { this.startTime = startTime; }

        public LocalTime getEndTime() { return endTime; }
        public void setEndTime(LocalTime endTime) { this.endTime = endTime; }

        public Boolean getIsBreak() { return isBreak; }
        public void setIsBreak(Boolean isBreak) { this.isBreak = isBreak; }

        public Integer getSequenceOrder() { return sequenceOrder; }
        public void setSequenceOrder(Integer sequenceOrder) { this.sequenceOrder = sequenceOrder; }

        public Map<DayOfWeek, SlotDetail> getDays() { return days; }
        public void setDays(Map<DayOfWeek, SlotDetail> days) { this.days = days; }
    }

    public static class SlotDetail {
        @JsonProperty("slot_id")
        private Long slotId;

        @JsonProperty("class_section_subject_id")
        private Long classSectionSubjectId;

        @JsonProperty("subject_id")
        private Long subjectId;

        @JsonProperty("subject_name")
        private String subjectName;

        @JsonProperty("teacher_id")
        private Long teacherId;

        @JsonProperty("teacher_name")
        private String teacherName;

        public SlotDetail() {}

        public SlotDetail(Long slotId, Long classSectionSubjectId, Long subjectId, String subjectName, Long teacherId, String teacherName) {
            this.slotId = slotId;
            this.classSectionSubjectId = classSectionSubjectId;
            this.subjectId = subjectId;
            this.subjectName = subjectName;
            this.teacherId = teacherId;
            this.teacherName = teacherName;
        }

        public Long getSlotId() { return slotId; }
        public void setSlotId(Long slotId) { this.slotId = slotId; }

        public Long getClassSectionSubjectId() { return classSectionSubjectId; }
        public void setClassSectionSubjectId(Long classSectionSubjectId) { this.classSectionSubjectId = classSectionSubjectId; }

        public Long getSubjectId() { return subjectId; }
        public void setSubjectId(Long subjectId) { this.subjectId = subjectId; }

        public String getSubjectName() { return subjectName; }
        public void setSubjectName(String subjectName) { this.subjectName = subjectName; }

        public Long getTeacherId() { return teacherId; }
        public void setTeacherId(Long teacherId) { this.teacherId = teacherId; }

        public String getTeacherName() { return teacherName; }
        public void setTeacherName(String teacherName) { this.teacherName = teacherName; }
    }

    public Long getClassId() { return classId; }
    public void setClassId(Long classId) { this.classId = classId; }

    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }

    public Long getSectionId() { return sectionId; }
    public void setSectionId(Long sectionId) { this.sectionId = sectionId; }

    public String getSectionName() { return sectionName; }
    public void setSectionName(String sectionName) { this.sectionName = sectionName; }

    public List<PeriodRow> getPeriods() { return periods; }
    public void setPeriods(List<PeriodRow> periods) { this.periods = periods; }
}
