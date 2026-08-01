package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.StudentAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentAssignmentRepository extends JpaRepository<StudentAssignment, Long> {

    List<StudentAssignment> findByAssignmentId(Long assignmentId);

    List<StudentAssignment> findByStudentId(Long studentId);

    long countByAssignmentId(Long assignmentId);

    long countByAssignmentIdAndStatus(Long assignmentId, String status);

    Optional<StudentAssignment> findByAssignmentIdAndStudentId(Long assignmentId, Long studentId);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("DELETE FROM StudentAssignment sa WHERE sa.assignment.id = :assignmentId")
    void deleteByAssignmentId(@org.springframework.data.repository.query.Param("assignmentId") Long assignmentId);
}
