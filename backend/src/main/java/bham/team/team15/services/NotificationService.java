package bham.team.team15.services;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.Notification;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.NotificationRepository;
import jakarta.transaction.Transactional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.lang.StackWalker.Option;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class NotificationService {
    private NotificationRepository repository;

    public NotificationService(NotificationRepository repository) {
        this.repository = repository;
    }

    public Optional<Notification> notification(UUID id) {
        return this.repository.findById(id);
    }

    public Page<Notification> notifications(User user, Pageable pageable) {
        return this.repository.getAllByToOrderBySentAtDesc(user, pageable);
    }

    @Transactional
    public boolean notifyUser(User user, String title, String body, Notification.Button button) {
        return (this.repository.save(new Notification(user, title, body, Optional.of(button))) != null);
    }

    @Transactional
    public boolean notifyUser(User user, String title, String body) {
        return (this.repository.save(new Notification(user, title, body, Optional.empty())) != null);
    }

    @Transactional
    public boolean notifyUsers(List<User> users, String title, String body, Notification.Button button) {
        return this.repository.saveAll(users.stream()
                .map((user) -> new Notification(user, title, body, Optional.of(button))).toList()) != null;
    }

    @Transactional
    public boolean notifyUsers(List<User> users, String title, String body) {
        return this.repository.saveAll(
                users.stream().map((user) -> new Notification(user, title, body, Optional.empty())).toList()) != null;
    }

    @Transactional
    public boolean markAsRead(UUID id) {
        return (this.repository.markRead(id) > 0);
    }

    @Transactional
    public boolean markAsUnread(UUID id) {
        return (this.repository.markUnread(id) > 0);
    }

    public long unreadCount(User user) {
        return this.repository.countNotificationByToAndRead(user, false);
    }

    @Transactional
    public int readAll(User user) {
        return this.repository.readAll(user);
    }

    @Transactional
    public int unreadAll(User user) {
        return this.repository.unreadAll(user);
    }

    @Transactional
    public int deleteAll(User user) {
        return this.repository.deleteAllByTo(user);
    }

    @Transactional
    public void delete(UUID id) {
        this.repository.deleteById(id);
    }

}
