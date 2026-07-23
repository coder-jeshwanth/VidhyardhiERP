package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.ClassSection;
import com.vidhyardhi.backend.entity.SchoolClass;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClassSectionRepository extends JpaRepository<ClassSection, Long> {
    List<ClassSection> findBySchoolClassId(Long classId);
    List<ClassSection> findBySchoolClassIdAndIsActiveTrue(Long classId);
    List<ClassSection> findByIsActiveTrue();
    boolean existsBySectionNameAndSchoolClassAndIsActiveTrue(String sectionName, SchoolClass schoolClass);
}
