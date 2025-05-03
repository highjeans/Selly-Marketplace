package bham.team.team15.controllers;

import bham.team.team15.entities.Profile;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.ProfileRepository;
import bham.team.team15.repositories.UserRepository;
import bham.team.team15.services.ReviewService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.Optional;
import java.util.UUID;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;


class ProfileControllerTest {

    private MockMvc mockMvc;
    private UserRepository userRepository;
    private ProfileRepository profileRepository;
    private ReviewService reviewService;

    private User mockUser;
    private Profile mockProfile;
    private final UUID userId = UUID.randomUUID();

    @BeforeEach
    void setUp() {
        userRepository = mock(UserRepository.class);
        profileRepository = mock(ProfileRepository.class);
        reviewService = mock(ReviewService.class);

        ProfileController controller = new ProfileController(userRepository, profileRepository, reviewService);

        this.mockMvc = MockMvcBuilders.standaloneSetup(controller)
            .build();

        mockUser = new User();
        mockUser.setId(userId);
        mockUser.setEmail("test@example.com");

        mockProfile = new Profile();
        mockProfile.setUser(mockUser);
        mockProfile.setDisplayName("Test User");
        mockProfile.setContact("1234567890");
        mockProfile.setPaymentType("PayPal");
        mockProfile.setBio("Hello!");
    }

    @Test
    void testUploadAvatar() throws Exception {
        byte[] imageBytes = "fake-image-content".getBytes();
        MockMultipartFile avatarFile = new MockMultipartFile("avatar", "avatar.jpg", "image/jpeg", imageBytes);

        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.of(mockUser));
        when(profileRepository.findByUserId(userId)).thenReturn(Optional.of(mockProfile));

        mockMvc.perform(multipart("/profiles/me/avatar")
                .file(avatarFile)
                .principal(() -> "test@example.com"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.message").value("Avatar uploaded successfully"));

        verify(profileRepository).save(any(Profile.class));
    }

    @Test
    void testServeAvatar() throws Exception {
        byte[] imageBytes = "avatar-content".getBytes();
        mockProfile.setProfileImage(imageBytes);
        mockProfile.setImageType("image/png");

        when(profileRepository.findByUserId(userId)).thenReturn(Optional.of(mockProfile));

        mockMvc.perform(get("/profiles/avatars/" + userId))
            .andExpect(status().isOk())
            .andExpect(content().contentType("image/png"))
            .andExpect(content().bytes(imageBytes));
    }

    @Test
    void testDeleteAvatar() throws Exception {
        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.of(mockUser));
        when(profileRepository.findByUserId(userId)).thenReturn(Optional.of(mockProfile));

        mockMvc.perform(delete("/profiles/me/avatar")
                .principal(() -> "test@example.com"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.message").value("Avatar deleted successfully"));

        verify(profileRepository).save(any(Profile.class));
    }
}
