package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.StudentAttendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface StudentAttendanceRepository extends JpaRepository<StudentAttendance, Long> {
    List<StudentAttendance> findByAttendanceId(Long attendanceId);
    List<StudentAttendance> findByStudentId(Long studentId);
    java.util.Optional<StudentAttendance> findByAttendanceIdAndStudentId(Long attendanceId, Long studentId);
}
