package bham.team.team15.repositories;

import bham.team.team15.controllers.AdminRouteController;
import bham.team.team15.entities.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {
    Optional<User> findById(@NonNull  UUID id);
    Optional<User> findByEmail(String email);
    Optional<User> findByActivationCode(String activationCode);
    Optional<User> findByResetCode(String resetCode);
    List<User> findAllByActivatedIsFalseAndActivationCodeIsNotNull();

    @Query("SELECT u from User u")
    Page<AdminRouteController.AdminUserDTO> findAllUsers(Pageable of);
    @Query("SELECT u.publicKey FROM User u WHERE u.id = :id")
    Optional<String> getPublicKeyById(UUID id);
    @Query("SELECT u.publicKey FROM User u WHERE u.email = :email")
    Optional<String> getPublicKeyByEmail(String email);
}
