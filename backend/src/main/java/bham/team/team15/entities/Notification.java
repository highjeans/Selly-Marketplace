package bham.team.team15.entities;

import bham.team.team15.utils.PaymentMethod;
import jakarta.persistence.*;
import jakarta.validation.constraints.Positive;
import org.hibernate.validator.constraints.Length;

import com.fasterxml.jackson.annotation.JsonIgnore;

import java.util.Date;
import java.util.Optional;
import java.util.UUID;

@Entity
@Table(name = "notifications")
public class Notification {
    public Notification() {

    }

    public Notification(User to, String title, String body, Optional<Button> button) {
        this.to = to;
        this.title = title;
        this.body = body;
        this.button = button.orElse(null);
        this.sentAt = new Date();
    }

    public static class Button {
        private String toUrl;
        private String label;

        public Button() {
        }

        public Button(String label, String toUrl) {
            this.toUrl = toUrl;
            this.label = label;
        }

        public String getToUrl() {
            return toUrl;
        }

        public void setToUrl(String toUrl) {
            this.toUrl = toUrl;
        }

        public String getLabel() {
            return label;
        }

        public void setLabel(String label) {
            this.label = label;
        }
    }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(nullable = false, updatable = false)
    private UUID id;

    // The person who the notification is going to be sent to
    @ManyToOne
    @JsonIgnore
    private User to;

    private String title;
    private String body;
    @Embedded
    private Button button;
    private boolean read = false;
    private Date sentAt;

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public User getTo() {
        return to;
    }

    public void setTo(User to) {
        this.to = to;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getBody() {
        return body;
    }

    public void setBody(String body) {
        this.body = body;
    }

    public Optional<Button> getButton() {
        return Optional.ofNullable(this.button);
    }

    public void setButton(Optional<Button> button) {
        this.button = button.orElse(null);
    }

    public boolean isRead() {
        return read;
    }

    public void setRead(boolean read) {
        this.read = read;
    }

    public Date getSentAt() {
        return sentAt;
    }

    public void setSentAt(Date sentAt) {
        this.sentAt = sentAt;
    }
}
