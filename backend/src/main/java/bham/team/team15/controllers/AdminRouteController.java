package bham.team.team15.controllers;

import bham.team.team15.entities.Authorities;
import bham.team.team15.entities.Profile;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.AuthoritiesRepository;
import bham.team.team15.repositories.ProfileRepository;
import bham.team.team15.repositories.UserRepository;
import bham.team.team15.services.AdminService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import org.hibernate.validator.constraints.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.io.Serializable;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/admin")
public class AdminRouteController {
    private final AdminService adminService;
    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;
    private final AuthoritiesRepository authoritiesRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminRouteController(AdminService adminService, UserRepository userRepository, ProfileRepository profileRepository, AuthoritiesRepository authoritiesRepository, PasswordEncoder passwordEncoder) {
        this.adminService = adminService;
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.authoritiesRepository = authoritiesRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping("/users")
    public Page<AdminUserDTO> getAllUsers(@PositiveOrZero @RequestParam(value = "take", required = false, defaultValue = "5") int take, @PositiveOrZero @RequestParam(value = "page", required = false, defaultValue = "0") int page) {
        return adminService.getAllUsers(PageRequest.of(page, take));
    }

    @PostMapping("/users")
    public NewUser createUser(@Valid @RequestBody NewUserBody newUser) {
        User user = new User();
        user.setEmail(newUser.email);
        user.setActivated(true);
        user.setActivationCode(null);
        user.setResetCode(null);
        Set<Authorities> authorities = new HashSet<>();
        authoritiesRepository.findByName("ROLE_USER").ifPresent(authorities::add);
        user.setRoles(authorities);
        userRepository.save(user);
        Profile profile = new Profile();
        profile.setUser(user);
        profileRepository.save(profile);
        return new NewUser(user);
    }

    public static class NewUser implements Serializable {
        public NewUser(User user) {
            this.id = user.getId().toString();
        }

        private String id;

        public String getId() {
            return id;
        }

        public void setId(String id) {
            this.id = id;
        }
    }
    public static class NewUserBody implements Serializable {
        public NewUserBody(String email) {
            this.email = email;
        }

        public NewUserBody() {}

        @Email
        @NotBlank
        private String email;

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<AdminUserDTO> getUser(@UUID @PathVariable String id) {
        User user = userRepository.findById(java.util.UUID.fromString(id)).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(new AdminUserDTO(user));
    }

    @DeleteMapping("/users/{id}")
    @ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT)
    public void deleteUser(@UUID @PathVariable String id) {
        userRepository.deleteById(java.util.UUID.fromString(id));
    }

    @PutMapping("/users/{id}")
    @ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT)
    public void updateUser(@UUID @PathVariable String id, @Valid @RequestBody AdminUser user) {
        User existingUser = userRepository.findById(java.util.UUID.fromString(id)).orElse(null);
        if (existingUser == null) return;

        if (user.getEmail() != null) {
            existingUser.setEmail(user.getEmail());
        }
        if (user.getActivated() != null && user.getActivated().isPresent()) {
            existingUser.setActivated(user.getActivated().get());
        }
        if (user.getPassword() != null && !user.getPassword().isEmpty()) {
            existingUser.setPassword(passwordEncoder.encode(user.getPassword()));
        }
        if (user.getProfile() != null) {
            if (user.getProfile().getDisplayName() != null) {
                existingUser.getProfile().setDisplayName(user.getProfile().getDisplayName());
            }
            if (user.getProfile().getBio() != null) {
                existingUser.getProfile().setBio(user.getProfile().getBio());
            }
            if (user.getProfile().getProfileImage() != null) {
                if (user.getProfile().getProfileImage().length() > 0) {
                    byte[] imageBytes = Base64.getDecoder().decode(user.getProfile().getProfileImage());
                    existingUser.getProfile().setProfileImage(imageBytes);
                } else {
                    existingUser.getProfile().setProfileImage(null);
                }
            }
            if (user.getProfile().getContact() != null) {
                existingUser.getProfile().setContact(user.getProfile().getContact());
            }
            if (user.getProfile().getPaymentType() != null) {
                existingUser.getProfile().setPaymentType(user.getProfile().getPaymentType());
            }
        }
        userRepository.save(existingUser);
    }

    public static class AdminUserDTO extends AdminUser {
        private String id;
        private List<String> roles;

        public AdminUserDTO(User user) {
            super(user);
            this.id = user.getId().toString();
            this.roles = user.getRoles().stream()
                    .map(Authorities::getName)
                    .collect(Collectors.toList());
        }

        public AdminUserDTO(String email, String password, Optional<Boolean> activated, AdminUserProfile profile, String id, List<String> roles) {
            super(email, password, activated, profile);
            this.id = id;
            this.roles = roles;
        }

        public AdminUserDTO() {
            roles = Collections.emptyList();
        }

        public String getId() {
            return id;
        }

        public void setId(String id) {
            this.id = id;
        }

        public List<String> getRoles() {
            return roles;
        }

        public void setRoles(List<String> roles) {
            this.roles = roles;
        }
    }

    public static class AdminUser implements Serializable {
        private String email;
        private Optional<Boolean> activated;
        private String password;
        private AdminUserProfile profile;

        public AdminUser(User user) {
            this.email = user.getEmail();
            this.password = "";
            this.activated = Optional.of(user.isActivated());
            this.profile = new AdminUserProfile(user.getProfile());
        }

        public AdminUser(String email, String password, Optional<Boolean> activated, AdminUserProfile profile) {
            this.email = email;
            this.password = password;
            this.activated = activated;
            this.profile = profile;
        }

        public AdminUser() {
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public Optional<Boolean> getActivated() {
            return activated;
        }

        public void setActivated(Optional<Boolean> activated) {
            this.activated = activated;
        }

        public AdminUserProfile getProfile() {
            return profile;
        }

        public void setProfile(AdminUserProfile profile) {
            this.profile = profile;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }

        @Override
        public String toString() {
            return "AdminUser{" +
                "email='" + email + '\'' +
                ", activated=" + activated +
                ", profile=" + profile +
                '}';
        }
    }
    public static class AdminUserProfile implements Serializable {
        private String displayName;
        private String bio;
        private String profileImage;
        private String contact;
        private String paymentType;

        public AdminUserProfile(String displayName, String bio, String profileImage, String contact, String paymentType) {
            this.displayName = displayName;
            this.bio = bio;
            this.profileImage = profileImage;
            this.contact = contact;
            this.paymentType = paymentType;
        }

        public AdminUserProfile() {
        }

        public AdminUserProfile(Profile profile) {
            if (profile != null) {
                this.displayName = profile.getDisplayName() == null ? "" : profile.getDisplayName();
                this.bio = profile.getBio() == null ? "" : profile.getBio();
                this.profileImage = profile.getProfileImage() == null ? null : Base64.getEncoder().encodeToString(profile.getProfileImage());
                this.contact = profile.getContact() == null ? "" : profile.getContact();
                this.paymentType = profile.getPaymentType() == null ? "" : profile.getPaymentType();
            }
        }

        public String getDisplayName() {
            return displayName;
        }

        public void setDisplayName(String displayName) {
            this.displayName = displayName;
        }

        public String getBio() {
            return bio;
        }

        public void setBio(String bio) {
            this.bio = bio;
        }

        public String getProfileImage() {
            return profileImage;
        }

        public void setProfileImage(String profileImage) {
            this.profileImage = profileImage;
        }

        public String getContact() {
            return contact;
        }

        public void setContact(String contact) {
            this.contact = contact;
        }

        public String getPaymentType() {
            return paymentType;
        }

        public void setPaymentType(String paymentType) {
            this.paymentType = paymentType;
        }

        @Override
        public String toString() {
            return "AdminUserProfile{" +
                "displayName='" + displayName + '\'' +
                ", bio='" + bio + '\'' +
                ", profileImage='" + profileImage + '\'' +
                ", contact='" + contact + '\'' +
                ", paymentType='" + paymentType + '\'' +
                '}';
        }
    }
}
