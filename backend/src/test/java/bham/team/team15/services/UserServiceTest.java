package bham.team.team15.services;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Captor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import bham.team.team15.configs.AuthenticationRoles;
import bham.team.team15.entities.Authorities;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.AuthoritiesRepository;
import bham.team.team15.repositories.ProfileRepository;
import bham.team.team15.repositories.UserRepository;
import bham.team.team15.transfer.vms.auth.SignupVM;

import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;

import java.util.Optional;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {
    private UserService userService;

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder encoder;

    @Mock
    private AuthoritiesRepository authoritiesRepository;

    @Mock
    private ProfileRepository profileRepository;

    @Captor
    ArgumentCaptor<User> userCaptor;

    @BeforeEach
    void setUp() {
        this.userService = new UserService(
                this.userRepository,
                this.encoder,
                this.authoritiesRepository,
                this.profileRepository);
    }

    @Test
    void registerUserTest() {
        // Set up test details
        final var details = new SignupVM();
        details.setPassword("12345678@Aa");
        details.setFullName("Test Student", "secret");
        final var auth = new Authorities();

        // Prepare mocks
        when(this.authoritiesRepository.findByName(AuthenticationRoles.ROLE_USER.toString()))
                .thenReturn(Optional.of(auth));
        when(this.encoder.encode(anyString())).thenReturn("encoded");
        when(this.userRepository.findByEmail(anyString())).thenAnswer(inv -> inv.getArgument(0, String.class)
                .equalsIgnoreCase("tst456@" + UserService.EMAIL_EXTENSION)
                        ? Optional.of(new User())
                        : Optional.empty());
        when(this.userRepository.save(any(User.class))).thenReturn(null);

        details.setEmail("TST123@" + UserService.EMAIL_EXTENSION);
        this.userService.registerUser(details);
        verify(this.userRepository, times(1)).save(this.userCaptor.capture());

        final var created = this.userCaptor.getValue();
        assertTrue(created.getEmail().equals("tst123@" + UserService.EMAIL_EXTENSION));
        assertEquals("encoded", created.getPassword());
        assertEquals(details.getFullName(), created.getFullName());
        assertFalse(created.isActivated());
        assertTrue(created.getRoles().contains(auth));
        assertEquals(1, created.getRoles().size());

        details.setEmail("tst456@" + UserService.EMAIL_EXTENSION);
        var err = assertThrows(
                RuntimeException.class,
                () -> this.userService.registerUser(details));
        assertEquals("You already have an account registered with this email", err.getMessage());

        details.setEmail("tst@789@" + UserService.EMAIL_EXTENSION);
        err = assertThrows(
                RuntimeException.class,
                () -> this.userService.registerUser(details));
        assertEquals("Email improperly formatted.", err.getMessage());

        details.setEmail("tst012@gmail.com");
        err = assertThrows(
                RuntimeException.class,
                () -> this.userService.registerUser(details));
        assertEquals(UserService.EMAIL_UNI_ERR, err.getMessage());

        verifyNoMoreInteractions(this.userRepository);
    }
}
