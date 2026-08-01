package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.MapAssessmentMarks;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface MapAssessmentMarksRepository extends JpaRepository<MapAssessmentMarks, Long> {
    Optional<MapAssessmentMarks> findByAssessmentIdAndSchoolClassIdAndStudentIdAndClassSectionSubjectId(Long assessmentId, Long classId, Long studentId, Long classSectionSubjectId);

    List<MapAssessmentMarks> findByStudentId(Long studentId);

    List<MapAssessmentMarks> findByAssessmentId(Long assessmentId);

    List<MapAssessmentMarks> findBySchoolClassId(Long classId);

    List<MapAssessmentMarks> findByClassSectionSubjectId(Long classSectionSubjectId);

    @Query("SELECT m FROM MapAssessmentMarks m WHERE " +
           "(:studentId IS NULL OR m.student.id = :studentId) AND " +
           "(:assessmentId IS NULL OR m.assessment.id = :assessmentId) AND " +
           "(:classId IS NULL OR m.schoolClass.id = :classId) AND " +
           "(:subjectId IS NULL OR m.classSectionSubject.id = :subjectId OR (m.classSectionSubject.subject IS NOT NULL AND m.classSectionSubject.subject.id = :subjectId))")
    List<MapAssessmentMarks> findByFilters(
        @Param("studentId") Long studentId,
        @Param("assessmentId") Long assessmentId,
        @Param("classId") Long classId,
        @Param("subjectId") Long subjectId
    );

    @Query("SELECT mam.schoolClass.id, SUM(mam.obtainedMarks), SUM(mam.assessment.maxMarks) " +
           "FROM MapAssessmentMarks mam " +
           "WHERE mam.schoolClass.academicYear.id = :academicYearId " +
           "GROUP BY mam.schoolClass.id")
    List<Object[]> findClassAverageMarksByAcademicYear(@Param("academicYearId") Long academicYearId);

    @Query("SELECT mam.assessment.id, mam.student.classSection.id, COUNT(mam) " +
           "FROM MapAssessmentMarks mam " +
           "WHERE mam.assessment.academicYear.id = :academicYearId " +
           "AND mam.obtainedMarks IS NOT NULL " +
           "AND mam.student.classSection IS NOT NULL " +
           "GROUP BY mam.assessment.id, mam.student.classSection.id")
    List<Object[]> countActualMarksPerAssessmentAndSectionByAcademicYear(@Param("academicYearId") Long academicYearId);

    @Query("SELECT mam.assessment.id, mam.classSectionSubject.id, COUNT(mam) " +
           "FROM MapAssessmentMarks mam " +
           "WHERE mam.assessment.academicYear.id = :academicYearId " +
           "AND mam.obtainedMarks IS NOT NULL " +
           "AND mam.classSectionSubject IS NOT NULL " +
           "GROUP BY mam.assessment.id, mam.classSectionSubject.id")
    List<Object[]> countActualMarksPerAssessmentAndCssByAcademicYear(@Param("academicYearId") Long academicYearId);
}



