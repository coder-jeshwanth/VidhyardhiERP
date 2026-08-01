package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.TimetableSlot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.DayOfWeek;
import java.util.List;
import java.util.Optional;

@Repository
public interface TimetableSlotRepository extends JpaRepository<TimetableSlot, Long> {

    List<TimetableSlot> findBySchoolClassId(Long classId);

    @Query("SELECT s FROM TimetableSlot s WHERE s.schoolClass.id = :classId AND " +
           "(:sectionId IS NULL AND s.classSection IS NULL OR s.classSection.id = :sectionId)")
    List<TimetableSlot> findByClassAndOptionalSection(
        @Param("classId") Long classId, 
        @Param("sectionId") Long sectionId
    );

    @Query("SELECT s FROM TimetableSlot s WHERE s.schoolClass.id = :classId AND " +
           "(:sectionId IS NULL AND s.classSection IS NULL OR s.classSection.id = :sectionId) AND " +
           "s.timePeriod.id = :timePeriodId AND s.dayOfWeek = :dayOfWeek")
    Optional<TimetableSlot> findByClassSectionPeriodAndDay(
        @Param("classId") Long classId,
        @Param("sectionId") Long sectionId,
        @Param("timePeriodId") Long timePeriodId,
        @Param("dayOfWeek") DayOfWeek dayOfWeek
    );

    @Query("SELECT s FROM TimetableSlot s WHERE s.schoolClass.id = :classId AND s.dayOfWeek = :dayOfWeek AND s.classSectionSubject.id = :classSectionSubjectId")
    List<TimetableSlot> findByClassAndDayAndClassSectionSubject(
        @Param("classId") Long classId,
        @Param("dayOfWeek") java.time.DayOfWeek dayOfWeek,
        @Param("classSectionSubjectId") Long classSectionSubjectId
    );

    @Query("SELECT s FROM TimetableSlot s WHERE s.teacher.id = :teacherId AND s.dayOfWeek = :dayOfWeek")
    List<TimetableSlot> findByTeacherIdAndDayOfWeek(
        @Param("teacherId") Long teacherId,
        @Param("dayOfWeek") java.time.DayOfWeek dayOfWeek
    );
}

