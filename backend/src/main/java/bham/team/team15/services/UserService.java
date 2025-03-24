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

    public User registerUser(SignupVM loginDetails) {
        userRepository.findByEmail(loginDetails.getEmail().toLowerCase()).ifPresent(user -> {
            throw new RuntimeException("You already have an account registered with this email");
        });
        User user = new User();
        user.setEmail(loginDetails.getEmail().toLowerCase());
        user.setPassword(passwordEncoder.encode(loginDetails.getPassword()));
        user.setFullName(loginDetails.getFullName());
        user.setActivated(false);
        user.setActivationCode(UUID.randomUUID().toString());
        Set<Authorities> authorities = new HashSet<>();
        authoritiesRepository.findByName(AuthenticationRoles.ROLE_USER.toString()).ifPresent(authorities::add);
        user.setRoles(authorities);
        userRepository.save(user);

        // Profile profile = new Profile();
        // profile.setUser(user);
        //
        // profileRepository.save(profile);

        return user;
    }

    public Optional<User> activateUser(String activationCode) {
        return userRepository.findByActivationCode(activationCode).map(user -> {
            user.setActivated(true);
            user.setActivationCode(null);

            Profile profile = new Profile();
            profile.setUser(user);
            // TODO: Add default values for other columns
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
}
