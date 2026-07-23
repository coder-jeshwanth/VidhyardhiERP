package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.Subject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SubjectRepository extends JpaRepository<Subject, Long> {
    List<Subject> findByIsActiveTrue();
    Optional<Subject> findBySubjectName(String subjectName);
    boolean existsBySubjectName(String subjectName);
}
