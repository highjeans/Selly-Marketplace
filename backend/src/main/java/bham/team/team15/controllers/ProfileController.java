package bham.team.team15.controllers;

import bham.team.team15.entities.Profile;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.ProfileRepository;
import bham.team.team15.repositories.UserRepository;

import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.Base64;

import java.security.Principal;

@RestController
@RequestMapping("profiles")
public class ProfileController {

    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;

    private static final Logger LOG = LoggerFactory.getLogger(ProfileController.class);

    @Value("${app.upload.dir:${user.home}/uploads/avatars}")
    private String uploadDir;

    public ProfileController(UserRepository userRepository, ProfileRepository profileRepository) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
    }
    //
    // @PostMapping("")
    // public ResponseEntity<?> createProfile(@RequestBody Profile profile,
    // Principal principal) {
    // String email = principal.getName();
    // User user = userRepository.findByEmail(email)
    // .orElseThrow(() -> new RuntimeException("User not found"));
    //
    // if(profileRepository.findByUserId(user.getId()).isPresent()){
    // throw new RuntimeException("Profile already exists");
    // }
    //
    // profile.setUser(user);
    // Profile savedProfile = profileRepository.save(profile);
    //
    // return ResponseEntity.ok(savedProfile);
    // }

    // own profile
    @GetMapping("/me")
    public Profile getMyProfile(Principal principal) {
        String email = principal.getName();
        LOG.info("Fetching profile for user " + email);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        LOG.info("Fetching profile for user " + user.getId());

        return profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Profile not found"));
    }

    // get profile by id
    @GetMapping("/{profileId}")
    public ResponseEntity<Profile> getProfileById(@PathVariable String profileId) {
        LOG.info("Finding user with id: {}", profileId);
        User user = userRepository.findById(UUID.fromString(profileId))
                .orElseThrow(() -> new RuntimeException("User not found"));

        Profile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Profile not found"));

        return ResponseEntity.ok(profile);
    }

    // update your own profile
    @PutMapping("/me")
    public ResponseEntity<Profile> updateMyProfile(@RequestBody @Valid Profile updatedProfile, Principal principal) {
        String email = principal.getName();
        LOG.info("Updating profile for user " + email);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Profile existingProfile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Profile not found"));

        existingProfile.setDisplayName(updatedProfile.getDisplayName());
        existingProfile.setContact(updatedProfile.getContact());
        existingProfile.setPaymentType(updatedProfile.getPaymentType());
        existingProfile.setBio(updatedProfile.getBio());

        profileRepository.save(existingProfile);

        return ResponseEntity.ok(existingProfile);
    }

    // avatar endpoint
    @PostMapping(value = "/me/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadAvatar(@RequestParam("avatar") MultipartFile file, Principal principal) {
        String email = principal.getName();
        LOG.info("Uploading avatar for user " + email);

        try {
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            Profile profile = profileRepository.findByUserId(user.getId())
                    .orElseThrow(() -> new RuntimeException("Profile not found"));

            // validate file
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "File is empty"));
            }

            // check file type
            String contentType = file.getContentType();
            if (contentType == null || !(contentType.equals("image/jpeg") ||
                    contentType.equals("image/png") ||
                    contentType.equals("image/gif") ||
                    contentType.equals("image/webp"))) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Only JPEG, PNG, GIF, and WebP files are allowed"));
            }

            profile.setProfileImage(file.getBytes());
            profile.setImageType(contentType);

            profileRepository.save(profile);

            return ResponseEntity.ok(Map.of("message", "Avatar uploaded successfully"));

        } catch (IOException e) {
            LOG.error("Failed to upload avatar", e);
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Failed to upload avatar: " + e.getMessage()));
        }
    }

    // Serve avatar images from the database
    @GetMapping("/avatars/{userId}")
    public ResponseEntity<?> serveAvatar(@PathVariable UUID userId) {
        try {
            Profile profile = profileRepository.findByUserId(userId)
                    .orElseThrow(() -> new RuntimeException("Profile not found"));

            byte[] imageData = profile.getProfileImage();
            if (imageData == null) {
                return ResponseEntity.notFound().build();
            }

            String contentType = profile.getImageType() != null ? profile.getImageType() : "image/jpeg";

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .body(imageData);

        } catch (RuntimeException e) {
            LOG.error("Failed to serve avatar", e);
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to serve avatar"));
        }
    }

    @PatchMapping("/me")
    public ResponseEntity<Profile> partialUpdateMyProfile(@RequestBody Profile updates, Principal principal) {
        String email = principal.getName();
        LOG.info("Partially updating profile for user " + email);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Profile existingProfile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Profile not found"));

        if (updates.getDisplayName() != null) {
            existingProfile.setDisplayName(updates.getDisplayName());
        }

        if (updates.getContact() != null) {
            existingProfile.setContact(updates.getContact());
        }

        if (updates.getPaymentType() != null) {
            existingProfile.setPaymentType(updates.getPaymentType());
        }

        if (updates.getBio() != null) {
            existingProfile.setBio(updates.getBio());
        }
        profileRepository.save(existingProfile);
        return ResponseEntity.ok(existingProfile);
    }

    @DeleteMapping("/me")
    public ResponseEntity<Profile> deleteMyProfile(Principal principal) {
        String email = principal.getName();
        LOG.info("Deleting profile for user " + email);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Profile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Profile not found"));
        profileRepository.delete(profile);
        return ResponseEntity.noContent().build();
    }

    // dummy reviews to calculate seller average
   /* @GetMapping("/me/reviews")
    public ResponseEntity<?> getDummyReviews(Principal principal) {
        String email = principal.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Profile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Profile not found"));

        // hardcoded dummy reviews
        List<Map<String, Object>> dummyReviews = List.of(
                Map.of("reviewer", "Alice", "rating", 5.0, "comment", "Excellent service!"),
                Map.of("reviewer", "Bob", "rating", 4.0, "comment", "Very good, but some delays."),
                Map.of("reviewer", "Charlie", "rating", 3.5, "comment", "Decent, but can be improved."));

        return ResponseEntity.ok(dummyReviews);
    }

    */
}
