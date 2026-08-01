package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.Parent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ParentRepository extends JpaRepository<Parent, Long> {
    List<Parent> findByStudentId(Long studentId);
    List<Parent> findByEmailOrPhoneNumber(String email, String phoneNumber);
}
