package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    List<Attendance> findBySchoolClassIdAndDate(Long classId, LocalDate date);

    @Query("SELECT a FROM Attendance a WHERE a.schoolClass.id = :classId AND " +
           "((:sectionId IS NULL AND a.classSection IS NULL) OR (a.classSection.id = :sectionId)) AND " +
           "a.timePeriod.id = :periodId AND a.date = :date")
    List<Attendance> findBySchoolClassIdAndClassSectionIdAndTimePeriodIdAndDate(
            @Param("classId") Long classId,
            @Param("sectionId") Long sectionId,
            @Param("periodId") Long periodId,
            @Param("date") LocalDate date
    );

    List<Attendance> findByDate(LocalDate date);
}
