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

    @Query("SELECT s FROM Student s WHERE s.id = :id OR s.user.id = :id ORDER BY s.id DESC")
    List<Student> findAllByUserIdOrId(@Param("id") Long id);

    @Query("SELECT s FROM Student s WHERE s.schoolClass.id = :classId AND (s.user.isDeleted = false OR s.user.isDeleted IS NULL)")
    List<Student> findAllBySchoolClassId(@Param("classId") Long classId);

    default Optional<Student> findByUserIdOrId(Long id) {
        List<Student> list = findAllByUserIdOrId(id);
        return list.isEmpty() ? Optional.empty() : Optional.of(list.get(0));
    }
}
