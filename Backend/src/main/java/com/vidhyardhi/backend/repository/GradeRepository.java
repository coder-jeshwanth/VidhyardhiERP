package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.Grade;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface GradeRepository extends JpaRepository<Grade, Long> {
    List<Grade> findByAssessmentId(Long assessmentId);
    void deleteByAssessmentId(Long assessmentId);
}
