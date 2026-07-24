package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.AcademicYear;
import com.vidhyardhi.backend.entity.SchoolClass;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SchoolClassRepository extends JpaRepository<SchoolClass, Long> {
    boolean existsByNameAndAcademicYear(String name, AcademicYear academicYear);
    List<SchoolClass> findByAcademicYearId(Long academicYearId);
    List<SchoolClass> findByClassTeacherId(Long classTeacherId);
}
