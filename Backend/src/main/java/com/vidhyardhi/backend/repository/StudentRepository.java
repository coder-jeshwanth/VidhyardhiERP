package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {
    @Query("SELECT s FROM Student s WHERE (s.user.isDeleted = false OR s.user.isDeleted IS NULL)")
    List<Student> findAllNonDeletedStudents();

    Optional<Student> findByUserId(Long userId);

    @Query("SELECT s FROM Student s WHERE s.user.id = :id OR s.id = :id")
    Optional<Student> findByUserIdOrId(@Param("id") Long id);
}
