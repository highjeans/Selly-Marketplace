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

        ex1.setPopularity(20l);
        ex1.setTagName("example1");

        ex2.setPopularity(15l);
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

    @Test
    public void testSimilarityRanking() {
        var input = new Tag();
        input.setTagName("playstation");

        Tag ex1 = new Tag(), ex2 = new Tag(), ex3 = new Tag(), ex4 = new Tag();
        ex1.setTagName("playstation4");
        ex1.setPopularity(30l);
        ex2.setTagName("playstation5");
        ex2.setPopularity(15l);
        ex3.setTagName("xbox");
        ex3.setPopularity(500l);
        ex4.setTagName("ps4");
        ex4.setPopularity(36l);

        List<Tag> examples = new ArrayList<>();
        examples.add(ex4);
        examples.add(ex3);
        examples.add(ex1);
        examples.add(ex2);

        List<Tag> expected = new ArrayList<>();
        expected.add(ex1);
        expected.add(ex2);
        expected.add(ex4);
        expected.add(ex3);

        examples.sort(input.byRecomendation());

        assertEquals(expected, examples);

    }
}
