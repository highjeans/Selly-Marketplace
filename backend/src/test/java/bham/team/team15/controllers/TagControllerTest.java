package bham.team.team15.controllers;

import bham.team.team15.entities.Tag;
import bham.team.team15.services.TagService;
import com.jayway.jsonpath.JsonPath;
import jakarta.transaction.Transactional;
import jakarta.validation.ConstraintViolationException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ExtendWith(MockitoExtension.class)
class TagControllerTest {

    @Mock
    private TagService tagService;
    private MockMvc mockMvc;

    // Example data
    private Tag xbox;
    private Tag playStation;
    private Tag ps4;
    private Tag ps5;
    private Tag playMobile;
    private Tag playingCards;

    private final ConstraintViolationException invalidTagName = new ConstraintViolationException("Test", null);

    @BeforeEach
    @Transactional
    void setUp() {
        this.mockMvc = MockMvcBuilders.standaloneSetup(new TagController(this.tagService)).build();

        // Example data:
        xbox = new Tag("xbox");
        xbox.setPopularity(4L);
        playStation = new Tag("playstation");
        playStation.setPopularity(5L);
        ps4 = new Tag("playstation4");
        ps4.setPopularity(2L);
        ps5 = new Tag("playstation5");
        ps5.setPopularity(3L);
        playMobile = new Tag("play-mobile");
        playMobile.setPopularity(1L);
        playingCards = new Tag("playing-cards");
        playingCards.setPopularity(2L);

    }

    @Test
    @Transactional
    void recommendations() throws Exception {
        when(this.tagService.recommendations(eq("invalid_request"), any(Pageable.class)))
            // Hacky fix to avoid: https://github.com/spring-projects/spring-data-commons/issues/2987:
            .thenReturn(new PageImpl<>(List.of(),PageRequest.of(0, 10), 0));
        this.mockMvc.perform(get("/tag/complete/invalid_request"))
            .andExpect(status().isOk())
            .andExpect(content().json("{content: [], totalElements: 0, numberOfElements: 0}"));

        final List<Tag> playExpected = List.of(playStation, ps5, ps4, playingCards, playMobile);
        when(this.tagService.recommendations("play", PageRequest.of(0, 5)))
            .thenReturn(new PageImpl<>(playExpected, PageRequest.of(0, 5), 5));
        var resStr = this.mockMvc.perform(get("/tag/complete/play"))
            .andExpect(status().isOk())
            .andExpect(content().json("{totalElements: 5, numberOfElements: 5}"))
            .andReturn().getResponse().getContentAsString();
        assertEquals(playExpected.stream().map(Tag::toString).toList(),JsonPath.read(resStr, "$.content[*]"));

        final List<Tag> xExpected = List.of(xbox);
        when(this.tagService.recommendations("x", PageRequest.of(0, 5)))
            .thenReturn(new PageImpl<>(xExpected, PageRequest.of(0,5), 1));
        resStr = this.mockMvc.perform(get("/tag/complete/x"))
            .andExpect(status().isOk())
            .andExpect(content().json("{totalElements:  1, numberOfElements:  1}"))
            .andReturn().getResponse().getContentAsString();
        assertEquals(xExpected.stream().map(Tag::toString).toList(),JsonPath.read(resStr, "$.content"));

        final List<Tag> playPageExpected = List.of(ps4,playingCards);
        when(this.tagService.recommendations("pl", PageRequest.of(1, 2)))
            .thenReturn(new PageImpl<>(playPageExpected, PageRequest.of(1, 2), 2));
        resStr = this.mockMvc.perform(get("/tag/complete/pl?page=1&pageLen=2"))
            .andExpect(status().isOk())
            .andExpect(content().json("{totalElements:  4, numberOfElements:  2}"))
            .andReturn().getResponse().getContentAsString();
        assertEquals(playPageExpected.stream().map(Tag::toString).toList(),JsonPath.read(resStr, "$.content"));

        verify(this.tagService, times(4)).recommendations(anyString(), any(Pageable.class));
    }

    @Test
    @Transactional
    void register() throws Exception {
        when(this.tagService.registerTag("xbox")).thenReturn(5L);
        when(this.tagService.registerTag("ps-vita")).thenReturn(1L);
        when(this.tagService.registerTag("01234567890123456789-extra-long")).thenThrow(invalidTagName);
        this.mockMvc.perform(post("/tag/register/xbox"))
            .andExpect(status().isOk())
            .andExpect(content().string("5"));
        this.mockMvc.perform(post("/tag/register/ps-vita"))
            .andExpect(status().isCreated())
            .andExpect(content().string("1"));
        this.mockMvc.perform(post("/tag/register/01234567890123456789-extra-long"))
            .andExpect(status().isBadRequest());
        verify(this.tagService, times(3)).registerTag(anyString());
    }

    @Test
    @Transactional
    void unRegister() throws Exception {
        when(this.tagService.unRegisterTag("invalid_name")).thenThrow(invalidTagName);
        when(this.tagService.unRegisterTag("xbox")).thenReturn(3L);
        when(this.tagService.unRegisterTag("play-mobile")).thenReturn(0L);
        this.mockMvc.perform(delete("/tag/unregister/invalid_name"))
            .andExpect(status().isBadRequest());
        this.mockMvc.perform(delete("/tag/unregister/xbox"))
            .andExpect(status().isOk())
            .andExpect(content().string("3"));
        this.mockMvc.perform(delete("/tag/unregister/play-mobile"))
            .andExpect(status().isNoContent()).andExpect(content().string("0"));
        verify(this.tagService, times(3)).unRegisterTag(anyString());
    }

    @Test
    void tagNameRegex() throws Exception {
        this.mockMvc.perform(get("/tag/regex"))
            .andExpect(status().isOk())
            .andExpect(content().string(Tag.TAG_NAME_REGEX));
    }
}
