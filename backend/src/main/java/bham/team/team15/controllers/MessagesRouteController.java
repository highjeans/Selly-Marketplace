package bham.team.team15.controllers;

import bham.team.team15.transfer.dtos.MessageListDTO;
import bham.team.team15.transfer.vms.message.ConversationVM;
import bham.team.team15.transfer.vms.message.EditMessageVM;
import bham.team.team15.transfer.vms.message.MessageVM;
import bham.team.team15.transfer.dtos.MessageDTO;
import bham.team.team15.entities.Message;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.UserRepository;
import bham.team.team15.services.MessageService;
import jakarta.validation.Valid;
import org.hibernate.validator.constraints.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/messages")
public class MessagesRouteController {
    private final MessageService messageService;
    private final UserRepository userRepository;

    public MessagesRouteController(MessageService messageService, UserRepository userRepository) {
        this.messageService = messageService;
        this.userRepository = userRepository;
    }

    @GetMapping("/unread")
    public ResponseEntity<Integer> countUnreadMessages(Authentication authentication) {
        Optional<User> optional = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject());
        if (optional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        User user = optional.get();
        int unreadCount = messageService.countUnreadMessages(user);
        return ResponseEntity.ok(unreadCount);
    }

    @GetMapping("/latest")
    public ResponseEntity<List<MessageListDTO>> getAllLatestMessages(Authentication authentication) {
        Optional<User> optional = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject());
        if (optional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        User user = optional.get();
        List<MessageListDTO> messages = messageService.getLatestMessagePerSenderByReceiver(user);
        final int[] i = {-1};
        return ResponseEntity.ok(messages.stream().filter(message -> {
            i[0]++;
            if (i[0] == 0) return true;
            return messages.subList(0, i[0]).stream().noneMatch(m -> m.getSender().getId().equals(message.getReceiver().getId()) && m.getReceiver().getId().equals(message.getSender().getId()));
        }).toList());
    }

    @GetMapping("/conversation")
    public List<MessageDTO> getConversationMessages(Authentication authentication, @UUID @RequestParam(name = "user") String recipientId) {
        User receiver = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject()).orElseThrow();
        User sender = userRepository.findById(java.util.UUID.fromString(recipientId)).orElseThrow();
        return messageService.getMessagesByReceiverAndSender(receiver, sender, receiver);
    }

    @PostMapping("/send")
    @ResponseStatus(HttpStatus.CREATED)
    public void sendMessage(Authentication authentication, @Valid @RequestBody ConversationVM body) {
        User sender = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject()).orElseThrow();
        User receiver = userRepository.findById(java.util.UUID.fromString(body.getId())).orElseThrow();
        messageService.sendMessage(body.getMessage(), sender, receiver, body.isEncrypted());
    }

    @PostMapping("/create")
    @ResponseStatus(HttpStatus.CREATED)
    public String sendMessage(Authentication authentication, @Valid @RequestBody MessageVM body) {
        User sender = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject()).orElseThrow();
        User receiver = userRepository.findByEmail(body.getEmail()).orElseThrow();
        messageService.sendMessage(body.getMessage(), sender, receiver, body.isEncrypted());
        return receiver.getId().toString();
    }

    @PutMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void editmessage(Authentication authentication, @PathVariable("id") String id, @Valid @RequestBody EditMessageVM body) {
        User user = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject()).orElseThrow();
        messageService.editMessage(body.getMessage(), id, user);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteMessage(Authentication authentication, @PathVariable("id") String id) {
        User user = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject()).orElseThrow();
        messageService.deleteMessage(id, user);
    }
}
