package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.AcademicYear;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AcademicYearRepository extends JpaRepository<AcademicYear, Long> {
    boolean existsByFromTimestampAndToTimestamp(LocalDateTime fromTimestamp, LocalDateTime toTimestamp);
    List<AcademicYear> findByIsActiveTrue();
}
