package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.LogMapAssessmentMarks;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LogMapAssessmentMarksRepository extends JpaRepository<LogMapAssessmentMarks, Long> {
}
