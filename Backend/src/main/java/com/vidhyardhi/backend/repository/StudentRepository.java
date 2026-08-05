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

    @Query("SELECT s FROM Student s WHERE s.user.id = :userId ORDER BY s.id DESC")
    List<Student> findAllByUserId(@Param("userId") Long userId);

    default Optional<Student> findByUserId(Long userId) {
        List<Student> list = findAllByUserId(userId);
        return list.isEmpty() ? Optional.empty() : Optional.of(list.get(0));
    }

    @Query("SELECT s FROM Student s WHERE s.id = :id OR s.user.id = :id ORDER BY s.id DESC")
    List<Student> findAllByUserIdOrId(@Param("id") Long id);

    @Query("SELECT s FROM Student s WHERE s.schoolClass.id = :classId AND (s.user.isDeleted = false OR s.user.isDeleted IS NULL)")
    List<Student> findAllBySchoolClassId(@Param("classId") Long classId);

    @Query("SELECT COUNT(s) > 0 FROM Student s WHERE s.rollNo = :rollNo AND (s.user.isDeleted = false OR s.user.isDeleted IS NULL)")
    boolean existsByRollNoAndNotDeleted(@Param("rollNo") String rollNo);

    @Query("SELECT COUNT(s) > 0 FROM Student s WHERE s.rollNo = :rollNo AND s.id <> :studentId AND (s.user.isDeleted = false OR s.user.isDeleted IS NULL)")
    boolean existsByRollNoAndNotDeletedExceptStudentId(@Param("rollNo") String rollNo, @Param("studentId") Long studentId);

    default Optional<Student> findByUserIdOrId(Long id) {
        List<Student> list = findAllByUserIdOrId(id);
        return list.isEmpty() ? Optional.empty() : Optional.of(list.get(0));
    }

    @Query("SELECT s FROM Student s WHERE s.schoolClass.id = :classId AND s.classSection.id = :sectionId AND (s.user.isDeleted = false OR s.user.isDeleted IS NULL)")
    List<Student> findAllBySchoolClassIdAndClassSectionId(@Param("classId") Long classId, @Param("sectionId") Long sectionId);

    @Query("SELECT s FROM Student s WHERE s.academicYear.id = :academicYearId AND (s.user.isDeleted = false OR s.user.isDeleted IS NULL)")
    List<Student> findByAcademicYearIdAndUserNotDeleted(@Param("academicYearId") Long academicYearId);

    @Query("SELECT s.classSection.id, COUNT(s) " +
           "FROM Student s " +
           "WHERE s.academicYear.id = :academicYearId AND (s.user.isDeleted = false OR s.user.isDeleted IS NULL) AND s.classSection IS NOT NULL " +
           "GROUP BY s.classSection.id")
    List<Object[]> countStudentsPerSectionByAcademicYear(@Param("academicYearId") Long academicYearId);
}


