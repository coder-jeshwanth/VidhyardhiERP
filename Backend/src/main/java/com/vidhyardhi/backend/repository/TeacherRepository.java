package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.Teacher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface TeacherRepository extends JpaRepository<Teacher, Long> {
    @Query("SELECT t FROM Teacher t WHERE (t.user.isDeleted = false OR t.user.isDeleted IS NULL)")
    List<Teacher> findAllNonDeletedTeachers();

    @Query("SELECT t FROM Teacher t WHERE t.user.isActive = true AND (t.user.isDeleted = false OR t.user.isDeleted IS NULL)")
    List<Teacher> findByUserIsActiveTrue();

    @Query("SELECT t FROM Teacher t WHERE t.user.id = :id OR t.id = :id")
    Optional<Teacher> findByUserIdOrId(@Param("id") Long id);
}
