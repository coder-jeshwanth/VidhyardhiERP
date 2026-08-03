package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.Feedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FeedbackRepository extends JpaRepository<Feedback, Long> {

    List<Feedback> findByParentIdAndIsDeletedFalseOrderByCreatedAtDesc(Long parentId);

    List<Feedback> findByStudentIdAndIsDeletedFalseOrderByCreatedAtDesc(Long studentId);

    List<Feedback> findByIsDeletedFalseOrderByCreatedAtDesc();

    List<Feedback> findByStatusAndIsDeletedFalseOrderByCreatedAtDesc(String status);
}
