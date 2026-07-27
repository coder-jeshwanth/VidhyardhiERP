package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    List<Attendance> findBySchoolClassIdAndDate(Long classId, LocalDate date);
    Optional<Attendance> findBySchoolClassIdAndClassSectionIdAndTimePeriodIdAndDate(Long classId, Long sectionId, Long periodId, LocalDate date);
    List<Attendance> findByDate(LocalDate date);
}
