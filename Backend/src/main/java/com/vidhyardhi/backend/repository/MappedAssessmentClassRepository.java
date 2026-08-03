package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.MappedAssessmentClass;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

@Repository
public interface MappedAssessmentClassRepository extends JpaRepository<MappedAssessmentClass, Long> {
    List<MappedAssessmentClass> findByAssessmentId(Long assessmentId);
    void deleteByAssessmentId(Long assessmentId);
    List<MappedAssessmentClass> findBySchoolClassId(Long classId);

    @Query("SELECT mac FROM MappedAssessmentClass mac WHERE mac.assessment.academicYear.id = :academicYearId")
    List<MappedAssessmentClass> findMappedClassesByAcademicYearId(@Param("academicYearId") Long academicYearId);
}

