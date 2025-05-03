package bham.team.team15.repositories;

import bham.team.team15.entities.Notification;

import bham.team.team15.entities.User;
import jakarta.transaction.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, UUID> {
    Page<Notification> getAllByToOrderBySentAtDesc(User to, Pageable pageable);

    Optional<Notification> findById(UUID id);

    @Modifying
    @Transactional
    @Query("""
                UPDATE Notification o
                SET o.read = true
                WHERE o.id = :id
            """)
    int markRead(UUID id);

    @Modifying
    @Transactional
    @Query("""
                UPDATE Notification o
                SET o.read = false
                WHERE o.id = :id
            """)
    int markUnread(UUID id);
    
    long countNotificationByToAndRead(User to, boolean read);

    @Modifying
    @Transactional
    @Query("""
        UPDATE Notification o
        SET o.read = true
        WHERE o.to = :user
    """)
    int readAll(User user);

    @Modifying
    @Transactional
    @Query("""
        UPDATE Notification o
        SET o.read = false
        WHERE o.to = :user
    """)
    int unreadAll(User user);

    int deleteAllByTo(User to);
}
