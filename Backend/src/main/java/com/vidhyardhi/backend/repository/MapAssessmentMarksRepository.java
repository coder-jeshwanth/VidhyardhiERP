package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.MapAssessmentMarks;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface MapAssessmentMarksRepository extends JpaRepository<MapAssessmentMarks, Long> {
    Optional<MapAssessmentMarks> findByAssessmentIdAndSchoolClassIdAndStudentIdAndSubjectId(Long assessmentId, Long classId, Long studentId, Long subjectId);
}
