package bham.team.team15.transfer.dtos;

import bham.team.team15.entities.Message;

import java.io.Serializable;
import java.time.Instant;

public class MessageDTO implements Serializable {
    private String id;
    private String message;
    private String sender;
    private String receiver;
    private Instant timestamp;
    private boolean modified;
    private boolean isEncrypted;

    public MessageDTO(Message message) {
        this.id = message.getId().toString();
        this.message = message.getMessage();
        this.sender = message.getSender().getEmail();
        this.receiver = message.getReceiver().getEmail();
        this.timestamp = message.getTimestamp();
        this.modified = message.isModified();
        this.isEncrypted = message.isEncrypted();
    }

    public MessageDTO(String id, String message, String sender, String receiver, Instant timestamp, boolean modified, boolean isEncrypted) {
        this.id = id;
        this.message = message;
        this.sender = sender;
        this.receiver = receiver;
        this.timestamp = timestamp;
        this.modified = modified;
        this.isEncrypted = isEncrypted;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getSender() {
        return sender;
    }

    public void setSender(String sender) {
        this.sender = sender;
    }

    public String getReceiver() {
        return receiver;
    }

    public void setReceiver(String receiver) {
        this.receiver = receiver;
    }

    public Instant getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(Instant timestamp) {
        this.timestamp = timestamp;
    }

    public boolean isModified() {
        return modified;
    }

    public void setModified(boolean modified) {
        this.modified = modified;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public boolean isEncrypted() {
        return isEncrypted;
    }

    public void setEncrypted(boolean encrypted) {
        isEncrypted = encrypted;
    }
}
