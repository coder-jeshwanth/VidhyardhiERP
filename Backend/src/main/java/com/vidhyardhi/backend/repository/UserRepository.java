package com.vidhyardhi.backend.repository;

import com.vidhyardhi.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Optional<User> findByPhoneNumber(String phoneNumber);

    @Query("SELECT u FROM User u WHERE (u.email = :email OR u.phoneNumber = :phone) AND (u.isDeleted = false OR u.isDeleted IS NULL)")
    List<User> findListByEmailOrPhoneNumber(@Param("email") String email, @Param("phone") String phone);

    default Optional<User> findByEmailOrPhoneNumber(String email, String phone) {
        List<User> users = findListByEmailOrPhoneNumber(email, phone);
        return users.isEmpty() ? Optional.empty() : Optional.of(users.get(0));
    }

    @Query("SELECT u FROM User u WHERE u.id = :id AND (u.isDeleted = false OR u.isDeleted IS NULL)")
    List<User> findListByIdAndNotDeleted(@Param("id") Long id);

    default Optional<User> findByIdAndNotDeleted(Long id) {
        List<User> users = findListByIdAndNotDeleted(id);
        return users.isEmpty() ? Optional.empty() : Optional.of(users.get(0));
    }
}
