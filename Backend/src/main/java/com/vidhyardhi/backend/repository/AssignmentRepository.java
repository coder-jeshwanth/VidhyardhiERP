package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AssignmentRepository extends JpaRepository<Assignment, Long> {

    @Query("SELECT a FROM Assignment a WHERE (a.isDeleted = false OR a.isDeleted IS NULL) ORDER BY a.id DESC")
    List<Assignment> findAllNonDeleted();

    @Query("SELECT a FROM Assignment a WHERE " +
           "(:academicYearId IS NULL OR a.academicYear.id = :academicYearId) AND " +
           "(:classId IS NULL OR a.schoolClass.id = :classId) AND " +
           "(:subjectId IS NULL OR a.subject.id = :subjectId) AND " +
           "(a.isDeleted = false OR a.isDeleted IS NULL) " +
           "ORDER BY a.id DESC")
    List<Assignment> findByFilters(
            @Param("academicYearId") Long academicYearId,
            @Param("classId") Long classId,
            @Param("subjectId") Long subjectId
    );

    @Query("SELECT COUNT(a) FROM Assignment a WHERE (a.isDeleted = false OR a.isDeleted IS NULL)")
    long countAllNonDeleted();

    @Query("SELECT COUNT(a) > 0 FROM Assignment a WHERE a.assignmentCode = :code AND (a.isDeleted = false OR a.isDeleted IS NULL)")
    boolean existsByAssignmentCodeAndNotDeleted(@Param("code") String code);
}
