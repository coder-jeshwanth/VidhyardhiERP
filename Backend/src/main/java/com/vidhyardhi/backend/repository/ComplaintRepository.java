package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ComplaintRepository extends JpaRepository<Complaint, Long> {

    List<Complaint> findByParentIdAndIsDeletedFalseOrderByCreatedAtDesc(Long parentId);

    List<Complaint> findByStudentIdAndIsDeletedFalseOrderByCreatedAtDesc(Long studentId);

    List<Complaint> findByIsDeletedFalseOrderByCreatedAtDesc();

    List<Complaint> findByStatusAndIsDeletedFalseOrderByCreatedAtDesc(String status);
}
