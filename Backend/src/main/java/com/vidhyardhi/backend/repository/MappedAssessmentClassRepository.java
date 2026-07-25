package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.MappedAssessmentClass;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MappedAssessmentClassRepository extends JpaRepository<MappedAssessmentClass, Long> {
    List<MappedAssessmentClass> findByAssessmentId(Long assessmentId);
    void deleteByAssessmentId(Long assessmentId);
}
