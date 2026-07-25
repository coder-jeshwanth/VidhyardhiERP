package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.MapTimetableAssessment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MapTimetableAssessmentRepository extends JpaRepository<MapTimetableAssessment, Long> {
    List<MapTimetableAssessment> findByAssessmentIdAndIsDeletedFalse(Long assessmentId);
    List<MapTimetableAssessment> findByAssessmentId(Long assessmentId);
    void deleteByAssessmentId(Long assessmentId);
}
