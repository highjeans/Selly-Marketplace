package bham.team.team15.services;

import bham.team.team15.dtos.MessageDTO;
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
    public List<MessageDTO> getMessagesByReceiverAndSender(User receiver, User sender) {
        return messageRepository.findByReceiverAndSenderOrderByTimestampDesc(receiver, sender);
    }

    @Transactional(readOnly = true)
    public List<Message> getLatestMessagePerSenderByReceiver(User user) {
        return messageRepository.findLatestMessagePerSenderByReceiver(user);
    }

    @Transactional
    public void sendMessage(@NotNull String message, @NotNull User sender, @NotNull User receiver) {
        messageRepository.save(new Message(sender, receiver, message, Instant.now(), false, false));
    }
}
