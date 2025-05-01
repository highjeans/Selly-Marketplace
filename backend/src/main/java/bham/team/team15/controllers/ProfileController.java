package bham.team.team15.controllers;

import bham.team.team15.entities.Profile;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.ProfileRepository;
import bham.team.team15.repositories.UserRepository;
import bham.team.team15.services.ReviewService;
import bham.team.team15.transfer.dtos.ProfileDTO;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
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
    private final ReviewService reviewService;

    private static final Logger LOG = LoggerFactory.getLogger(ProfileController.class);

    @Value("${app.upload.dir:${user.home}/uploads/avatars}")
    private String uploadDir;

    public ProfileController(UserRepository userRepository, ProfileRepository profileRepository,
            ReviewService reviewService) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.reviewService = reviewService;
    }

    // own profile
    @GetMapping("/me")
    public ProfileDTO getMyProfile(Principal principal) {
        String email = principal.getName();
        LOG.info("Fetching profile for user {}", email);
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));

        Profile profile = profileRepository.findByUserId(user.getId())
            .orElseThrow(() -> new RuntimeException("Profile not found"));

        ProfileDTO out = new ProfileDTO(profile);
        // Also send review information to the client.
        out.setRating(this.reviewService.getAverageRating(user));
        return out;
    }


    // get profile by id
    @GetMapping("/{profileId}")
    public ResponseEntity<ProfileDTO> getProfileById(@PathVariable String profileId) {
        LOG.info("Finding user with id: {}", profileId);
        User user = userRepository.findById(UUID.fromString(profileId))
            .orElseThrow(() -> new RuntimeException("User not found"));

        Profile profile = profileRepository.findByUserId(user.getId())
            .orElseThrow(() -> new RuntimeException("Profile not found"));

        ProfileDTO out = new ProfileDTO(profile);
        // Also send review information to the client
        out.setRating(this.reviewService.getAverageRating(user));
        return ResponseEntity.ok(out);
    }


    // update your own profile
    @PutMapping("/me")
    public ResponseEntity<ProfileDTO> updateMyProfile(@RequestBody @Valid Profile updatedProfile, Principal principal) {
        String email = principal.getName();
        LOG.info("Updating profile for user {}", email);
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));

        Profile existingProfile = profileRepository.findByUserId(user.getId())
            .orElseThrow(() -> new RuntimeException("Profile not found"));

        existingProfile.setDisplayName(updatedProfile.getDisplayName());
        existingProfile.setContact(updatedProfile.getContact());
        existingProfile.setPaymentType(updatedProfile.getPaymentType());
        existingProfile.setBio(updatedProfile.getBio());

        profileRepository.save(existingProfile);

        return ResponseEntity.ok(new ProfileDTO(existingProfile));
    }


    // avatar endpoint
    @PostMapping(value = "/me/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadAvatar(@RequestParam("avatar") MultipartFile file, Principal principal) {
        String email = principal.getName();
        LOG.info("Uploading avatar for user {}", email);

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
    public ResponseEntity<ProfileDTO> partialUpdateMyProfile(@RequestBody Profile updates, Principal principal) {
        String email = principal.getName();
        LOG.info("Partially updating profile for user {}", email);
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
        return ResponseEntity.ok(new ProfileDTO(existingProfile));
    }


    @DeleteMapping("/me/avatar")
    public ResponseEntity<?> deleteAvatar(Principal principal) {
        String email = principal.getName();
        LOG.info("Deleting avatar for user {}", email);

        try {
            User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

            Profile profile = profileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Profile not found"));

            profile.setProfileImage(null);
            profile.setImageType(null);
            profileRepository.save(profile);

            return ResponseEntity.ok(Map.of("message", "Avatar deleted successfully"));
        } catch (Exception e) {
            LOG.error("Failed to delete avatar", e);
            return ResponseEntity.internalServerError()
                .body(Map.of("error", "Failed to delete avatar: " + e.getMessage()));
        }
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
