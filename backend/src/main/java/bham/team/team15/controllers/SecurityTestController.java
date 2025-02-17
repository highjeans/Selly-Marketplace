package bham.team.team15.controllers;

import bham.team.team15.entities.User;
import bham.team.team15.repositories.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Optional;

@RestController
@RequestMapping("/test")
public class SecurityTestController {
    private final UserRepository userRepository;

    public SecurityTestController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/str")
    public String test(Authentication authentication) { // Below is how you get the current user
        User user = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject()).orElseThrow();
        return "Hello World" + user.getEmail();
    }
}
