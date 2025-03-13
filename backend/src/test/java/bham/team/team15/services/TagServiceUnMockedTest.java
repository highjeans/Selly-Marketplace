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
    @Transactional
    void setUp() {
        tagService = new TagService(this.tagRepository);
        this.tagRepository.clear();
    }

    @Test
    @Transactional
    void recommendations() {
        var xbox = new Tag("xbox");
        xbox.setPopularity(5L);
        var playStation = new Tag("playstation");
        playStation.setPopularity(6L);
        var ps4 = new Tag("playstation4");
        ps4.setPopularity(3L);
        var ps5 = new Tag("playstation5");
        ps5.setPopularity(4L);
        var playMobile  = new Tag("play-mobile");
        playMobile.setPopularity(1L);
        var playingCards = new Tag("playing-cards");
        playingCards.setPopularity(2L);

        final var test = "pl";

        tagRepository.saveAll(List.of(playStation, xbox, ps4, ps5, playMobile, playingCards));

        var page = tagService.recommendations(test, PageRequest.of(0,3));
        assertIterableEquals(List.of(playStation,ps5,ps4), page);
        page = tagService.recommendations(test, PageRequest.of(1,3));
        assertIterableEquals(List.of(playingCards,playMobile), page);
    }
}