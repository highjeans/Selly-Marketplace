package bham.team.team15.entities;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.Base64;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
public class ProfileTest {

    @Test
    public void testSettersAndGetters() {
        User user = new User();
        UUID userId = UUID.randomUUID();
        user.setId(userId);

        byte[] imageBytes = "fake-image".getBytes();
        String imageType = "image/png";

        Profile profile = new Profile();
        profile.setUser(user);
        profile.setDisplayName("Test User");
        profile.setContact("1234567890");
        profile.setPaymentType("PayPal");
        profile.setBio("This is a bio.");
        profile.setProfileImage(imageBytes);
        profile.setImageType(imageType);

        assertEquals("Test User", profile.getDisplayName());
        assertEquals("1234567890", profile.getContact());
        assertEquals("PayPal", profile.getPaymentType());
        assertEquals("This is a bio.", profile.getBio());
        assertEquals(user, profile.getUser());
        assertArrayEquals(imageBytes, profile.getProfileImage());
        assertEquals(imageType, profile.getImageType());
    }

    @Test
    public void testProfileImageEncoding() {
        byte[] imageData = "some-binary-data".getBytes();
        String base64 = Base64.getEncoder().encodeToString(imageData);

        assertEquals("c29tZS1iaW5hcnktZGF0YQ==", base64); // hardcoded expected Base64 of "some-binary-data"
    }

    @Test
    public void testConstructor() {
        User user = new User();
        byte[] imageBytes = "img".getBytes();

        Profile profile = new Profile(user, "Name", "123", "Bank", "Bio", imageBytes, "image/jpeg");

        assertEquals("Name", profile.getDisplayName());
        assertEquals("123", profile.getContact());
        assertEquals("Bank", profile.getPaymentType());
        assertEquals("Bio", profile.getBio());
        assertArrayEquals(imageBytes, profile.getProfileImage());
        assertEquals("image/jpeg", profile.getImageType());
    }
}
