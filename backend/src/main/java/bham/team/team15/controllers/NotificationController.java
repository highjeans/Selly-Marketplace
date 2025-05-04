package bham.team.team15.controllers;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;

import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import bham.team.team15.entities.Notification;
import bham.team.team15.entities.User;
import bham.team.team15.services.NotificationService;
import bham.team.team15.services.UserService;

@RestController
@RequestMapping("/notification")
public class NotificationController {
    private final UserService uService;
    private final NotificationService nService;

    private static final Pageable page(int page) {
        return PageRequest.of(page, 10);
    }

    public NotificationController(UserService uService, NotificationService nService) {
        this.uService = uService;
        this.nService = nService;
    }

    private User getUser(Authentication authentication) {
        var user = uService.getUser(authentication);
        return user.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    private Notification getNotification(UUID id) {
        var notif = nService.notification(id);
        return notif.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    // NOTE: there is no post mapping as the creation is intended to be handled on
    // the backend

    @GetMapping("/{page}")
    public ResponseEntity<Page<Notification>> getNotifications(Authentication authentication,
            @PathVariable("page") int page) {
        var user = getUser(authentication);
        return ResponseEntity.ok(nService.notifications(user, page(page)));
    }

    @GetMapping("/count")
    public ResponseEntity<Long> getUnreadCount(Authentication authentication) {
        var user = getUser(authentication);
        return ResponseEntity.ok(nService.unreadCount(user));
    }

    @GetMapping("/first/{n}")
    public ResponseEntity<Page<Notification>> getFirstN(Authentication authentication, @PathVariable("n") int n) {
        var user = getUser(authentication);
        return ResponseEntity.ok(nService.notifications(user, PageRequest.of(0, n)));
    }

    @PostMapping("/read/{id}")
    public ResponseEntity<Boolean> read(Authentication authentication, @PathVariable("id") UUID id) {
        var user = getUser(authentication);
        if (getNotification(id).getTo() == user) {
            boolean status = this.nService.markAsRead(id);
            if (status) {
                return ResponseEntity.ok(true);
            }
        }

        // No need to be more specific than this
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(false);
    }

    @PostMapping("/unread/{id}")
    public ResponseEntity<Boolean> unread(Authentication authentication, @PathVariable("id") UUID id) {
        var user = getUser(authentication);
        if (getNotification(id).getTo() == user) {
            boolean status = this.nService.markAsUnread(id);
            if (status) {
                return ResponseEntity.ok(true);
            }
        }

        // No need to be more specific than this
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(false);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Boolean> delete(Authentication authentication, @PathVariable("id") UUID id) {
        var user = getUser(authentication);
        if (getNotification(id).getTo() == user) {
            this.nService.delete(id);
            return ResponseEntity.ok(true);
        }

        // No need to be more specific than this
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(false);
    }

    @PostMapping("/readall")
    public ResponseEntity<Integer> readAll(Authentication authentication) {
        var user = getUser(authentication);
        int read = this.nService.readAll(user);
        return ResponseEntity.ok(read);
    }

    @PostMapping("/unreadall")
    public ResponseEntity<Integer> unreadAll(Authentication authentication) {
        var user = getUser(authentication);
        int unread = this.nService.unreadAll(user);
        return ResponseEntity.ok(unread);
    }

    @DeleteMapping("/all")
    public ResponseEntity<Integer> deleteAll(Authentication authentication) {
        var user = getUser(authentication);
        int deleted = this.nService.deleteAll(user);
        return ResponseEntity.ok(deleted);
    }
}
