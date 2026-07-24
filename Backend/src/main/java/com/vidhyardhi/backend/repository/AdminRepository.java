package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.Admin;
import com.vidhyardhi.backend.entity.User;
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

    @Query("SELECT a FROM Admin a WHERE a.id = :id OR a.user.id = :id ORDER BY a.id DESC")
    List<Admin> findAllByUserIdOrId(@Param("id") Long id);

    Optional<Admin> findByUser(User user);

    default Optional<Admin> findByUserIdOrId(Long id) {
        List<Admin> list = findAllByUserIdOrId(id);
        return list.isEmpty() ? Optional.empty() : Optional.of(list.get(0));
    }
}
