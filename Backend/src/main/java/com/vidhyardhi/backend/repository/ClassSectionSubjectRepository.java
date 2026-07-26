package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.ClassSection;
import com.vidhyardhi.backend.entity.ClassSectionSubject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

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
}
