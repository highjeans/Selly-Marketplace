package bham.team.team15.entities;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
public class TagTest {

    @Test
    public void testTagNameValidation() {
        final var validator = new Tag.TagNameValidator();
        final var badNames = new String[] {
                "",
                "special-chars-****",
                "spaces ",
                "Capitals",
                "12345679012345678901234567890-too-long",
                "ab" // Too short
        };
        String message;
        for (final var badName : badNames) {
            message = "\"" + badName + "\" should not be valid";
            assertFalse(validator.isValid(badName,null), message);
        }

        final var goodNames = new String[] {
                "an-example",
                "of-some-tags",
                "that-are-not-illegal"
        };
        for (final var goodName : goodNames) {
            message = goodName + " should be valid";
            assertTrue(validator.isValid(goodName, null), message);
        }
    }

    @Test
    public void testEquality() {
        Tag ex1 = new Tag("example1"), ex2 = new Tag("example2"); Tag ex3 = new Tag("example1");
        ex1.setPopularity(20L);
        ex2.setPopularity(15L);
        ex3.setPopularity(25L);

        assertNotEquals(ex1, ex2);
        assertEquals(ex1, ex3);
    }
}
