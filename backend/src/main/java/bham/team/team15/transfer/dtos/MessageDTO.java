package bham.team.team15.transfer.dtos;

import bham.team.team15.entities.Message;

import java.io.Serializable;
import java.time.Instant;

public class MessageDTO implements Serializable {
    private String message;
    private String sender;
    private String receiver;
    private Instant timestamp;
    private boolean modified;

    public MessageDTO(Message message) {
        this.message = message.getMessage();
        this.sender = message.getSender().getEmail();
        this.receiver = message.getReceiver().getEmail();
        this.timestamp = message.getTimestamp();
        this.modified = message.isModified();
    }

    public MessageDTO(String message, String sender, String receiver, Instant timestamp, boolean modified) {
        this.message = message;
        this.sender = sender;
        this.receiver = receiver;
        this.timestamp = timestamp;
        this.modified = modified;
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
}
