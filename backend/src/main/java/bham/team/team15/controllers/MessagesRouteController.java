package bham.team.team15.controllers;

import bham.team.team15.controllers.helpers.ConversationVM;
import bham.team.team15.entities.Message;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.UserRepository;
import bham.team.team15.services.MessageService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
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
    public List<Message> getConversationMessages(Authentication authentication, @Email @RequestParam(name = "user") String email) {
        User receiver = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject()).orElseThrow();
        User sender = userRepository.findByEmail(email).orElseThrow();
        return messageService.getMessagesByReceiverAndSender(sender, receiver);
    }

    @PostMapping("/send")
    @ResponseStatus(HttpStatus.CREATED)
    public void sendMessage(Authentication authentication, @Valid @RequestBody ConversationVM body) {
        User sender = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject()).orElseThrow();
        User receiver = userRepository.findByEmail(body.getEmail()).orElseThrow();
        messageService.sendMessage(body.getEmail(), body.getMessage(), sender, receiver);
    }
}
