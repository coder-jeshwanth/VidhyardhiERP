package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.ClassSection;
import com.vidhyardhi.backend.entity.ClassSectionSubject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

@Repository
public interface ClassSectionSubjectRepository extends JpaRepository<ClassSectionSubject, Long> {
    List<ClassSectionSubject> findByClassSection(ClassSection classSection);
    List<ClassSectionSubject> findByClassSectionInAndIsActiveTrue(List<ClassSection> classSections);
    List<ClassSectionSubject> findByClassSectionIn(List<ClassSection> classSections);
    List<ClassSectionSubject> findByTeacherId(Long teacherId);
    List<ClassSectionSubject> findBySchoolClassId(Long classId);
    List<ClassSectionSubject> findBySchoolClassIdAndIsActiveTrue(Long classId);
    List<ClassSectionSubject> findBySubjectIdIn(List<Long> subjectIds);

    @Query("SELECT css.classSection.id, COUNT(css) " +
           "FROM ClassSectionSubject css " +
           "WHERE css.academicYear.id = :academicYearId AND css.isActive = true AND css.classSection IS NOT NULL " +
           "GROUP BY css.classSection.id")
    List<Object[]> countSubjectsPerSectionByAcademicYear(@Param("academicYearId") Long academicYearId);

    @Query("SELECT css FROM ClassSectionSubject css WHERE css.academicYear.id = :academicYearId AND css.isActive = true")
    List<ClassSectionSubject> findByAcademicYearIdAndIsActiveTrue(@Param("academicYearId") Long academicYearId);
}

