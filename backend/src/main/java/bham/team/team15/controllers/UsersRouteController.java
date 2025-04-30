package bham.team.team15.controllers;

import bham.team.team15.transfer.vms.auth.LoginVM;
import bham.team.team15.transfer.vms.auth.ResetPasswordCallbackVM;
import bham.team.team15.transfer.vms.auth.ResetPasswordVM;
import bham.team.team15.transfer.vms.auth.SignupVM;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.UserRepository;
import bham.team.team15.services.UserService;
import bham.team.team15.utils.JwtUtils;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.hibernate.validator.constraints.UUID;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.authentication.builders.AuthenticationManagerBuilder;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@RestController
@RequestMapping("/users")
public class UsersRouteController {
    private static final Logger LOG = LoggerFactory.getLogger(UsersRouteController.class);
    private final UserService userService;
    private final AuthenticationManagerBuilder authenticationManager;
    private final JwtEncoder jwtEncoder;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UsersRouteController(UserService userService, AuthenticationManagerBuilder authenticationManager,
            JwtEncoder jwtEncoder, UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userService = userService;
        this.authenticationManager = authenticationManager;
        this.jwtEncoder = jwtEncoder;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @SuppressWarnings("SameReturnValue")
    @GetMapping("/check")
    public String check() {
        return "";
    }

    @GetMapping("/usersFullName")
    public String getUsersFullName(@UUID @RequestParam String id) {
        return userRepository.findById(java.util.UUID.fromString(id)).orElseThrow().getFullName();
    }

    @GetMapping("/usersEmail")
    public String getUsersEmail(@UUID @RequestParam String id) {
        return userRepository.findById(java.util.UUID.fromString(id)).orElseThrow().getEmail();
    }

    @PostMapping("/login")
    public ResponseEntity<JWTToken> login(@Valid @RequestBody LoginVM loginDetails) {
        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(loginDetails.getEmail(),
                loginDetails.getPassword());
        Authentication authentication = authenticationManager.getObject().authenticate(auth);
        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = createToken(authentication);
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(jwt);
        return new ResponseEntity<>(new JWTToken(jwt), headers, HttpStatus.OK);
    }

    @SuppressWarnings("SameReturnValue")
    @PostMapping("/signup/activate")
    public String activate(@RequestParam String token) {
        if (userService.activateUser(token).isEmpty()) {
            throw new RuntimeException("No User account is associated with the provided token");
        }
        return "redirect:/"; // TODO: Use actual "dashboard" path
    }

    @PostMapping("/signup")
    @ResponseStatus(HttpStatus.CREATED)
    public ResponseEntity<String> signup(@Valid @RequestBody SignupVM userDetails) {
        if (userDetails.getSecret() == null || !userDetails.getSecret().equals("pancakes")) {
            return new ResponseEntity<>("Invalid secret", HttpStatus.BAD_REQUEST);
        }

        User user = userService.registerUser(userDetails);
        // TODO: Send activation Email
        return new ResponseEntity<>(user.getActivationCode(), HttpStatus.CREATED); // temporary while email service is
                                                                                   // not functional
    }

    private String createToken(Authentication authentication) {
        List<String> authorities = authentication.getAuthorities().stream().map(GrantedAuthority::getAuthority)
                .toList();
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuedAt(now)
                .expiresAt(now.plus(7, ChronoUnit.DAYS))
                .subject(authentication.getName())
                .claim("auth", authorities)
                .claim("id", userRepository.findByEmail(authentication.getName()).orElseThrow().getId())
                .build();
        JwsHeader jwsHeader = JwsHeader.with(JwtUtils.JWT_ALGORITHM).build();
        return jwtEncoder.encode(JwtEncoderParameters.from(jwsHeader, claims)).getTokenValue();
    }

    public static class JWTToken {
        private String token;

        public JWTToken(String token) {
            this.token = token;
        }

        @JsonProperty("token")
        public String getToken() {
            return token;
        }

        public void setToken(String token) {
            this.token = token;
        }
    }

    @PostMapping("/reset-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void resetPassword(@Valid @RequestBody ResetPasswordVM resetPasswordVM) {
        User user = userRepository.findByEmail(resetPasswordVM.getEmail()).orElseThrow();
        user.setResetCode(java.util.UUID.randomUUID().toString());
        userRepository.save(user);
    }

    @PostMapping("/reset-password/activate")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void activateResetPassword(@Valid @RequestBody ResetPasswordCallbackVM resetPasswordCallbackVM) {
        User user = userRepository.findByResetCode(resetPasswordCallbackVM.getToken()).orElseThrow();
        user.setPassword(passwordEncoder.encode(resetPasswordCallbackVM.getPassword()));
        user.setResetCode(null);
        userRepository.save(user);
    }
}
