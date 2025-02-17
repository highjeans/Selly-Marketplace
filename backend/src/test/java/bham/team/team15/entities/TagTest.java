package bham.team.team15.entities;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
public class TagTest {
    @Test
    public void testEquality() {
        Tag ex1 = new Tag(), ex2 = new Tag();

        ex1.setPopularity(20L);
        ex1.setTagName("example1");

        ex2.setPopularity(15L);
        ex2.setTagName("example2");

        assertNotEquals(ex1, ex2);

        ex2.setTagName("example1");
        assertEquals(ex1, ex2);
    }

}
