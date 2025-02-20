package bham.team.team15.services;

import bham.team.team15.entities.Tag;
import bham.team.team15.repositories.TagRepository;
import jakarta.transaction.Transactional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.PageRequest;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertIterableEquals;

@SpringBootTest
public class TagServiceUnMockedTest {
    private TagService tagService;

    @Autowired
    private TagRepository tagRepository;

    @BeforeEach
    void setUp() {
        tagService = new TagService(tagRepository);
        tagRepository.deleteAll();
    }

    @Test
    @Transactional
    void recommendations() {
        var xbox = new Tag(new Tag.TagName("xbox"));
        xbox.setPopularity(4L);
        var playStation = new Tag(new Tag.TagName("playstation"));
        playStation.setPopularity(5L);
        var ps4 = new Tag(new Tag.TagName("playstation4"));
        ps4.setPopularity(2L);
        var ps5 = new Tag(new Tag.TagName("playstation5"));
        ps5.setPopularity(3L);
        var playMobile  = new Tag(new Tag.TagName("play-mobile"));
        playMobile.setPopularity(1L);
        var playingCards = new Tag(new Tag.TagName("playing cards"));
        playingCards.setPopularity(2L);

        final var test = new Tag.TagName("play");

        tagRepository.saveAll(List.of(playStation, xbox, ps4, ps5, playMobile, playingCards));

        var page = tagService.recommendations(test, PageRequest.of(0,3));
        assertIterableEquals(List.of(playStation,ps5,ps4), page);
        page = tagService.recommendations(test, PageRequest.of(1,3));
        assertIterableEquals(List.of(playingCards,playMobile), page);
    }
}