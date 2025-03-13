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
        List<Message> messages = messageRepository.findByReceiverAndSenderOrderByTimestampDesc(receiver, sender);
        System.out.println(messages);
        return messages.stream().peek(message ->{ if (message.getReceiver().getId().equals(me.getId())) {message.setRead(true);} }).map(MessageDTO::new).collect(Collectors.toList());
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
