package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.TimePeriod;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TimePeriodRepository extends JpaRepository<TimePeriod, Long> {
    List<TimePeriod> findBySchoolClassIdOrderByStartTimeAsc(Long classId);
    List<TimePeriod> findBySchoolClassIdOrderBySequenceOrderAsc(Long classId);
    List<TimePeriod> findBySchoolClassIdAndAcademicYearIdOrderBySequenceOrderAsc(Long classId, Long academicYearId);
}
