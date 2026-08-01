package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.Assessment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

@Repository
public interface AssessmentRepository extends JpaRepository<Assessment, Long> {
    List<Assessment> findByIsDeletedFalse();

    @Query("SELECT a FROM Assessment a WHERE a.academicYear.id = :academicYearId AND (a.isDeleted = false OR a.isDeleted IS NULL)")
    List<Assessment> findByAcademicYearIdAndNotDeleted(@Param("academicYearId") Long academicYearId);
}

