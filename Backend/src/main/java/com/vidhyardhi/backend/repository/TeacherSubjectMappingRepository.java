package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.TeacherSubjectMapping;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TeacherSubjectMappingRepository extends JpaRepository<TeacherSubjectMapping, Long> {
    List<TeacherSubjectMapping> findByTeacherId(Long teacherId);
    List<TeacherSubjectMapping> findByTeacherIdAndIsActiveTrue(Long teacherId);
    void deleteByTeacherId(Long teacherId);
}
