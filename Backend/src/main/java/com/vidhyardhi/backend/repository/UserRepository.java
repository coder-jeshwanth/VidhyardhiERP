package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Optional<User> findByPhoneNumber(String phoneNumber);

    @Query("SELECT u FROM User u WHERE (u.email = :email OR u.phoneNumber = :phone) AND (u.isDeleted = false OR u.isDeleted IS NULL)")
    Optional<User> findByEmailOrPhoneNumber(@Param("email") String email, @Param("phone") String phone);

    @Query("SELECT u FROM User u WHERE u.id = :id AND (u.isDeleted = false OR u.isDeleted IS NULL)")
    Optional<User> findByIdAndNotDeleted(@Param("id") Long id);
}
