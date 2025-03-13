package bham.team.team15.controllers;

import bham.team.team15.controllers.helpers.ConversationVM;
import bham.team.team15.controllers.helpers.MessageVM;
import bham.team.team15.dtos.MessageDTO;
import bham.team.team15.entities.Message;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.UserRepository;
import bham.team.team15.services.MessageService;
import jakarta.validation.Valid;
import org.hibernate.validator.constraints.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/messages")
public class MessagesRouteController {
    private final MessageService messageService;
    private final UserRepository userRepository;

    public MessagesRouteController(MessageService messageService, UserRepository userRepository) {
        this.messageService = messageService;
        this.userRepository = userRepository;
    }

    @GetMapping("/latest")
    public List<Message> getAllLatestMessages(Authentication authentication) {
        User user = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject()).orElseThrow();
        return messageService.getLatestMessagePerSenderByReceiver(user);
    }

    @GetMapping("/conversation")
    public List<MessageDTO> getConversationMessages(Authentication authentication, @UUID @RequestParam(name = "user") String recipientId) {
        User receiver = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject()).orElseThrow();
        User sender = userRepository.findById(java.util.UUID.fromString(recipientId)).orElseThrow();
        List<MessageDTO> messages = messageService.getMessagesByReceiverAndSender(receiver, sender, receiver);
        return messages.isEmpty() ? messageService.getMessagesByReceiverAndSender(sender, receiver, receiver) : messages;
    }

    @PostMapping("/send")
    @ResponseStatus(HttpStatus.CREATED)
    public void sendMessage(Authentication authentication, @Valid @RequestBody ConversationVM body) {
        User sender = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject()).orElseThrow();
        User receiver = userRepository.findById(java.util.UUID.fromString(body.getId())).orElseThrow();
        messageService.sendMessage(body.getMessage(), sender, receiver);
    }

    @PostMapping("/create")
    @ResponseStatus(HttpStatus.CREATED)
    public String sendMessage(Authentication authentication, @Valid @RequestBody MessageVM body) {
        User sender = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject()).orElseThrow();
        User receiver = userRepository.findByEmail(body.getEmail()).orElseThrow();
        messageService.sendMessage(body.getMessage(), sender, receiver);
        return receiver.getId().toString();
    }
}
