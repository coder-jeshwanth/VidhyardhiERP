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

    @Query("SELECT t FROM Teacher t WHERE t.id = :id OR t.user.id = :id ORDER BY t.id DESC")
    List<Teacher> findAllByUserIdOrId(@Param("id") Long id);

    default Optional<Teacher> findByUserIdOrId(Long id) {
        List<Teacher> list = findAllByUserIdOrId(id);
        return list.isEmpty() ? Optional.empty() : Optional.of(list.get(0));
    }

    @Query("SELECT t FROM Teacher t WHERE t.user.id = :userId ORDER BY t.id DESC")
    List<Teacher> findAllByUserId(@Param("userId") Long userId);

    default Optional<Teacher> findByUserId(Long userId) {
        List<Teacher> list = findAllByUserId(userId);
        return list.isEmpty() ? Optional.empty() : Optional.of(list.get(0));
    }

    Optional<Teacher> findByUserIdAndAcademicYearId(Long userId, Long academicYearId);

    @Query("SELECT t FROM Teacher t WHERE t.academicYear.id = :academicYearId AND (t.user.isDeleted = false OR t.user.isDeleted IS NULL)")
    List<Teacher> findByAcademicYearIdAndUserNotDeleted(@Param("academicYearId") Long academicYearId);
}
