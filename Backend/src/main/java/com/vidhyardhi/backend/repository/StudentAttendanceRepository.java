package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.StudentAttendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

@Repository
public interface StudentAttendanceRepository extends JpaRepository<StudentAttendance, Long> {
    List<StudentAttendance> findByAttendanceId(Long attendanceId);
    List<StudentAttendance> findByStudentId(Long studentId);
    java.util.Optional<StudentAttendance> findByAttendanceIdAndStudentId(Long attendanceId, Long studentId);

    @Query("SELECT sa.attendance.date, sa.status, COUNT(sa) " +
           "FROM StudentAttendance sa " +
           "WHERE sa.student.academicYear.id = :academicYearId " +
           "GROUP BY sa.attendance.date, sa.status")
    List<Object[]> findAttendanceCountByDateAndStatus(@Param("academicYearId") Long academicYearId);
}

