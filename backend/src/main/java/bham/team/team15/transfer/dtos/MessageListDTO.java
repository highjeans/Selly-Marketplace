package bham.team.team15.transfer.dtos;

import bham.team.team15.entities.Message;
import bham.team.team15.entities.User;

import java.io.Serializable;
import java.time.Instant;

public class MessageListDTO implements Serializable {
    private String id;
    private UserDTO sender;
    private UserDTO receiver;
    private String message;
    private Instant timestamp;
    private boolean read;
    private boolean modified;
    private boolean isEncrypted;

    public MessageListDTO() {
    }

    public  MessageListDTO(Message message) {
        this.id = message.getId().toString();
        this.sender = new UserDTO(message.getSender());
        this.receiver = new UserDTO(message.getReceiver());
        this.message = message.getMessage();
        this.timestamp = message.getTimestamp();
        this.read = message.isRead();
        this.modified = message.isModified();
        this.isEncrypted = message.isEncrypted();
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public UserDTO getSender() {
        return sender;
    }

    public void setSender(UserDTO sender) {
        this.sender = sender;
    }

    public UserDTO getReceiver() {
        return receiver;
    }

    public void setReceiver(UserDTO receiver) {
        this.receiver = receiver;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public Instant getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(Instant timestamp) {
        this.timestamp = timestamp;
    }

    public boolean isRead() {
        return read;
    }

    public void setRead(boolean read) {
        this.read = read;
    }

    public boolean isModified() {
        return modified;
    }

    public void setModified(boolean modified) {
        this.modified = modified;
    }

    public boolean isEncrypted() {
        return isEncrypted;
    }

    public void setEncrypted(boolean encrypted) {
        isEncrypted = encrypted;
    }

    public static class UserDTO implements Serializable {
        private String id;
        private String fullName;
        private String email;
        private String publicKey;

        public UserDTO() {
        }

        public UserDTO(User user) {
            this.id = user.getId().toString();
            this.fullName = user.getProfile() == null || user.getProfile().getDisplayName().isBlank() ? user.getEmail().substring(0, user.getEmail().indexOf("@")) : user.getProfile().getDisplayName();
            this.email = user.getEmail();
            this.publicKey = user.getPublicKey() != null ? user.getPublicKey() : "";
        }

        public String getId() {
            return id;
        }

        public void setId(String id) {
            this.id = id;
        }

        public String getFullName() {
            return fullName;
        }

        public void setFullName(String fullName) {
            this.fullName = fullName;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPublicKey() {
            return publicKey;
        }

        public void setPublicKey(String publicKey) {
            this.publicKey = publicKey;
        }
    }
}
