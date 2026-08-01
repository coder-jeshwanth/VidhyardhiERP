package com.vidhyardhi.backend.dto;

import java.time.LocalDate;
import java.util.List;

public class ParentAttendanceDayResponseDto {
    private LocalDate date;
    private String className;
    private int totalCount;
    private int presentCount;
    private int absentCount;
    private List<PeriodRecord> records;

    public ParentAttendanceDayResponseDto() {}

    public ParentAttendanceDayResponseDto(LocalDate date, String className, int totalCount, int presentCount, int absentCount, List<PeriodRecord> records) {
        this.date = date;
        this.className = className;
        this.totalCount = totalCount;
        this.presentCount = presentCount;
        this.absentCount = absentCount;
        this.records = records;
    }

    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }

    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }

    public int getTotalCount() { return totalCount; }
    public void setTotalCount(int totalCount) { this.totalCount = totalCount; }

    public int getPresentCount() { return presentCount; }
    public void setPresentCount(int presentCount) { this.presentCount = presentCount; }

    public int getAbsentCount() { return absentCount; }
    public void setAbsentCount(int absentCount) { this.absentCount = absentCount; }

    public List<PeriodRecord> getRecords() { return records; }
    public void setRecords(List<PeriodRecord> records) { this.records = records; }

    public static class PeriodRecord {
        private String periodName;
        private String timing;
        private String subjectName;
        private String status;
        private String remarks;

        public PeriodRecord() {}

        public PeriodRecord(String periodName, String timing, String subjectName, String status, String remarks) {
            this.periodName = periodName;
            this.timing = timing;
            this.subjectName = subjectName;
            this.status = status;
            this.remarks = remarks;
        }

        public String getPeriodName() { return periodName; }
        public void setPeriodName(String periodName) { this.periodName = periodName; }

        public String getTiming() { return timing; }
        public void setTiming(String timing) { this.timing = timing; }

        public String getSubjectName() { return subjectName; }
        public void setSubjectName(String subjectName) { this.subjectName = subjectName; }

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }

        public String getRemarks() { return remarks; }
        public void setRemarks(String remarks) { this.remarks = remarks; }
    }
}
