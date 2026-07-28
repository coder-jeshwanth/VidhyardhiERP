package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.LogStudentAttendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LogStudentAttendanceRepository extends JpaRepository<LogStudentAttendance, Long> {
}
