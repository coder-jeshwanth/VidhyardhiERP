package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.Admin;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AdminRepository extends JpaRepository<Admin, Long> {
    List<Admin> findAllByUserIsActiveTrue();

    @Query("SELECT a FROM Admin a WHERE a.user.isDeleted = false OR a.user.isDeleted IS NULL")
    List<Admin> findAllNonDeletedAdmins();

    @Query("SELECT a FROM Admin a WHERE a.user.id = :id OR a.id = :id")
    Optional<Admin> findByUserIdOrId(@Param("id") Long id);
}
