package bham.team.team15.services;

import bham.team.team15.configs.AuthenticationRoles;
import bham.team.team15.transfer.vms.auth.SignupVM;
import bham.team.team15.entities.Authorities;
import bham.team.team15.entities.Profile;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.AuthoritiesRepository;
import bham.team.team15.repositories.ProfileRepository;
import bham.team.team15.repositories.UserRepository;
import jakarta.transaction.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.KeyFactory;
import java.security.PublicKey;
import java.security.spec.X509EncodedKeySpec;
import java.util.HashSet;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

@Service
@Transactional
public class UserService {
    private static final Logger LOG = LoggerFactory.getLogger(UserService.class);
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthoritiesRepository authoritiesRepository;
    private final ProfileRepository profileRepository;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder,
            AuthoritiesRepository authoritiesRepository, ProfileRepository profileRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authoritiesRepository = authoritiesRepository;
        this.profileRepository = profileRepository;
    }

    public Optional<User> findById(UUID id) {
        return userRepository.findById(id);
    }

    public static final String EMAIL_EXTENSION = "student.bham.ac.uk";
    public static final String EMAIL_UNI_ERR = "You must use a University of Birmingham student email address.";
    private String validateEmail(final SignupVM loginDetails) throws RuntimeException {
        final var email = loginDetails.getEmail().toLowerCase();

        userRepository.findByEmail(email).ifPresent(user -> {
            throw new RuntimeException("You already have an account registered with this email");
        });

        final var parts = email.split("@");
        if (parts.length != 2) throw new RuntimeException("Email improperly formatted.");

        if (!parts[1].equalsIgnoreCase(EMAIL_EXTENSION)) 
            throw new RuntimeException(EMAIL_UNI_ERR);

        return email;
    }

    public User registerUser(SignupVM loginDetails) throws RuntimeException {
        final var email = validateEmail(loginDetails);

        User user = new User();
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(loginDetails.getPassword()));
        user.setFullName(loginDetails.getFullName());
        user.setActivated(false);
        user.setActivationCode(UUID.randomUUID().toString());

        Set<Authorities> authorities = new HashSet<>();
        authoritiesRepository.findByName(AuthenticationRoles.ROLE_USER.toString()).ifPresent(authorities::add);
        user.setRoles(authorities);

        userRepository.save(user);

        return user;
    }

    public Optional<User> activateUser(String activationCode) {
        return userRepository.findByActivationCode(activationCode).map(user -> {
            user.setActivated(true);
            user.setActivationCode(null);

            Profile profile = new Profile();
            profile.setUser(user);
            profile.setDisplayName(user.getFullName());
            profile.setContact("Not Provided");
            profile.setPaymentType("None");
            profile.setBio("This is a default bio.");
            profile.setProfileImage(null);
            profile.setImageType(null);
            profileRepository.save(profile);
            return user;
        });
    }

    @Scheduled(cron = "0 0 1 * * ?")
    public void removeUnActivatedUsers() {
        userRepository.findAllByActivatedIsFalseAndActivationCodeIsNotNull().forEach(user -> {
            LOG.debug("Removing unactivated user {}", user.getEmail());
            userRepository.delete(user);
        });
    }

    public Optional<User> getUser(Authentication authentication) {
        return userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject());
    }

    public boolean isValidPublicKey(String publicKey) {
        if (publicKey == null || publicKey.isEmpty()) return false;
        try {
            // Check if the public key is a valid Base64 encoded string
            byte[] decodedKey = java.util.Base64.getDecoder().decode(publicKey);
            // check if key is a valid ECDH with secp256r1 and x509 format
            KeyFactory keyFactory = KeyFactory.getInstance("EC");
            X509EncodedKeySpec keySpec = new X509EncodedKeySpec(decodedKey);
            PublicKey key = keyFactory.generatePublic(keySpec);
            // Check if the key is of the correct type
            return key.getAlgorithm().equals("EC") && key.getFormat().equals("X.509");
        } catch (Exception e) {
            return false; // Invalid Base64 string
        }
    }
}
