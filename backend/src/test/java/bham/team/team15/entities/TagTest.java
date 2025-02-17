package bham.team.team15.entities;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

import java.util.ArrayList;
import java.util.List;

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

    @Test
    public void testLevenshtein() {
        Tag ex1 = new Tag(), ex2 = new Tag();

        ex1.setTagName("kitten");
        ex2.setTagName("sitting");
        assertEquals(3, ex1.levenshteinDistance(ex2));

        ex1.setTagName("uninformed");
        ex2.setTagName("uniformed");
        assertEquals(1, ex1.levenshteinDistance(ex2));

        ex1.setTagName("saturday");
        ex2.setTagName("sunday");
        assertEquals(3, ex1.levenshteinDistance(ex2));
    }

}
