package bham.team.team15.services;

import bham.team.team15.entities.Message;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.MessageRepository;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@Transactional
public class MessageService {
    private final MessageRepository messageRepository;

    public MessageService(MessageRepository messageRepository) {
        this.messageRepository = messageRepository;
    }

    @Transactional(readOnly = true)
    public List<Message> getMessagesByReceiverAndSender(User receiver, User sender) {
        return messageRepository.findByReceiverAndSenderOrderByTimestampDesc(receiver, sender);
    }

    @Transactional(readOnly = true)
    public List<Message> getLatestMessagePerSenderByReceiver(User receiver) {
        return messageRepository.findLatestMessagePerSenderByReceiver(receiver);
    }

    @Transactional
    public void sendMessage(@Email @NotNull String email, @NotNull String message, @NotNull User sender, @NotNull User receiver) {
        messageRepository.save(new Message(sender, receiver, message, Instant.now(), false, false));
    }
}
