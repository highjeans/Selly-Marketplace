package bham.team.team15.services;

import bham.team.team15.transfer.dtos.MessageDTO;
import bham.team.team15.entities.Message;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.MessageRepository;
import bham.team.team15.transfer.dtos.MessageListDTO;
import jakarta.validation.constraints.NotNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class MessageService {
    private final MessageRepository messageRepository;

    public MessageService(MessageRepository messageRepository) {
        this.messageRepository = messageRepository;
    }

    @Transactional
    public List<MessageDTO> getMessagesByReceiverAndSender(User receiver, User sender, User me) {
        List<Message> messages = messageRepository.getConversation(receiver, sender);
        return messages.stream().peek(message ->{ if (message.getReceiver().getId().equals(me.getId())) {message.setRead(true);} }).map(MessageDTO::new).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<MessageListDTO> getLatestMessagePerSenderByReceiver(User user) {
        return messageRepository.findLatestMessagePerSenderByReceiver(user);
    }

    @Transactional
    public void sendMessage(@NotNull String message, @NotNull User sender, @NotNull User receiver, boolean encrypted) {
        messageRepository.save(new Message(sender, receiver, message, Instant.now(), false, false, encrypted));
    }

    @Transactional
    public void editMessage(String message, String id, User user) {
        Message m = messageRepository.findById(java.util.UUID.fromString(id)).orElseThrow();
        if (m.getSender().equals(user)) {
            m.setMessage(message);
            m.setModified(true);
            messageRepository.save(m);
        }
        else {
            throw new RuntimeException("You are not the sender of this message");
        }
    }

    public void deleteMessage(String id, User user) {
        Message m = messageRepository.findById(java.util.UUID.fromString(id)).orElseThrow();
        if (m.getSender().equals(user)) {
            messageRepository.delete(m);
        }
        else {
            throw new RuntimeException("You are not the sender of this message");
        }
    }

    public int countUnreadMessages(User user) {
        return messageRepository.countAllByReceiverAndIsReadFalse(user);
    }
}
