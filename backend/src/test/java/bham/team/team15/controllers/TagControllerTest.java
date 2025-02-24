package bham.team.team15.controllers;

import bham.team.team15.entities.Tag;
import bham.team.team15.repositories.TagRepository;
import jakarta.transaction.Transactional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;

@SpringBootTest
@AutoConfigureMockMvc
class TagControllerTest {

    @Autowired
    private TagController tagController;
    @Autowired
    private TagRepository tagRepository;
    private MockMvc mockMvc;

    @BeforeEach
    @Transactional
    void setUp() {
        this.mockMvc = MockMvcBuilders.standaloneSetup(tagController).build();
        tagRepository.deleteAll();

        // Example data:
        var xbox = new Tag("xbox");
        xbox.setPopularity(4L);
        var playStation = new Tag("playstation");
        playStation.setPopularity(5L);
        var ps4 = new Tag("playstation4");
        ps4.setPopularity(2L);
        var ps5 = new Tag("playstation5");
        ps5.setPopularity(3L);
        var playMobile = new Tag("play-mobile");
        playMobile.setPopularity(1L);
        var playingCards = new Tag("playing-cards");
        playingCards.setPopularity(2L);

        tagRepository.saveAll(List.of(xbox, playingCards, playMobile, playStation, ps4, ps5));
    }

    @Test
    @Transactional
    void recommendations() throws Exception {
        this.mockMvc.perform(get("/tag/complete/invalid_request"))
                .andExpect(status().isBadRequest());
        this.mockMvc.perform(get("/tag/complete/play")).andExpect(status().isOk());
    }

    @Test
    @Transactional
    void register() throws Exception {
        this.mockMvc.perform(post("/tag/register/xbox"))
                .andExpect(status().isOk())
                .andExpect(content().string("5"));
        this.mockMvc.perform(post("/tag/register/ps-vita"))
                .andExpect(status().isCreated())
                .andExpect(content().string("1"));
        this.mockMvc.perform(post("/tag/register/01234567890123456789-extra-long"))
                .andExpect(status().isBadRequest());
    }

    @Test
    @Transactional
    void unRegister() throws Exception {
        this.mockMvc.perform(delete("/tag/unregister/invalid_name"))
                .andExpect(status().isBadRequest());
       this.mockMvc.perform(delete("/tag/unregister/xbox"))
               .andExpect(status().isOk())
               .andExpect(content().string("3"));
       this.mockMvc.perform(delete("/tag/unregister/play-mobile"))
               .andExpect(status().isNoContent()).andExpect(content().string("0"));
       assertTrue(this.tagRepository.findById("play-mobile").isEmpty());
    }

    @Test
    void tagNameRegex() throws Exception {
        this.mockMvc.perform(get("/tag/regex"))
                .andExpect(status().isOk())
                .andExpect(content().string(Tag.TAG_NAME_REGEX));
    }
}