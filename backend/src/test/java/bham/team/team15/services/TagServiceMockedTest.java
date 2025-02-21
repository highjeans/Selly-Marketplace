package bham.team.team15.services;

import bham.team.team15.entities.Tag;
import bham.team.team15.repositories.TagRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@SpringBootTest
@ExtendWith(MockitoExtension.class)
class TagServiceMockedTest {

    private TagService tagService;

    @Mock
    private TagRepository tagRepository;

    @BeforeEach
    void setUp() {
        this.tagService = new TagService(this.tagRepository);
    }

    @Test
    void registerTag() {
        // Prepare info
        final @Tag.TagName String tagName= "sunday";

        var tagPop2 = new Tag(tagName);
        tagPop2.setPopularity(2L);

        // Mock up repository responses.
        when(tagRepository.findById(tagName))
                .thenReturn(Optional.empty())
                .thenReturn(Optional.empty())
                .thenReturn(Optional.of(new Tag(tagName)))
                .thenReturn(Optional.of(new Tag(tagName)))
                .thenReturn(Optional.of(tagPop2));
        when(tagRepository.save(new Tag(tagName))).thenReturn(new Tag(tagName));

        // Perform the service Actions and assertions.
        var res = tagService.getTag(tagName);
        assertFalse(res.isPresent());

        tagService.registerTag(tagName);
        res = tagService.getTag(tagName);
        assertTrue(res.isPresent());
        assertEquals(1L, res.get().getPopularity());

        tagService.registerTag(tagName);
        res = tagService.getTag(tagName);
        assertTrue(res.isPresent());
        assertEquals(2L, res.get().getPopularity());

        // Perform extra mock assertions.
        verify(tagRepository, times(5)).findById(anyString());
        verify(tagRepository, times(1)).save(any(Tag.class));
    }

    @Test
    void unRegisterTag() {
        // Make relevant data
        final @Tag.TagName String tagName = "sunday";
        final @Tag.TagName String badName = "NOT FOUND";
        var tagWithPopularity = new Tag(tagName);
        tagWithPopularity.setPopularity(2L);

        // Mock up the repository
        when(tagRepository.findById(tagName))
                .thenReturn(Optional.of(tagWithPopularity))
                .thenReturn(Optional.of(tagWithPopularity))
                .thenReturn(Optional.of(new Tag(tagName)))
                .thenReturn(Optional.of(new Tag(tagName)))
                .thenReturn(Optional.of(new Tag(tagName)))
                .thenReturn(Optional.of(new Tag(tagName)))
                .thenReturn(Optional.empty());
        when(tagRepository.findById(badName)).thenReturn(Optional.empty());

        // Perform actions and validations
        var res = tagService.getTag(tagName);
        assertTrue(res.isPresent());
        assertEquals(2L, res.get().getPopularity());

        tagService.unRegisterTag(tagName);
        res = tagService.getTag(tagName);
        assertTrue(res.isPresent());
        assertEquals(1L, res.get().getPopularity());

        tagService.unRegisterTag(badName);
        res = tagService.getTag(tagName);
        assertTrue(res.isPresent());
        assertEquals(1L, res.get().getPopularity());

        tagService.unRegisterTag(tagName);
        res = tagService.getTag(tagName);
        assertFalse(res.isPresent());

        // Additional assertions and test method call counts
        verify(tagRepository, times(1)).delete(any(Tag.class));
    }

    @Test
    void getTag() {
        final @Tag.TagName String test = "test";
        final @Tag.TagName String not_found = "not-found";
        when(tagRepository.findById(test)).thenReturn(Optional.of(new Tag(test)));
        when(tagRepository.findById(not_found)).thenReturn(Optional.empty());

        final var tag = tagService.getTag(test);
        assertTrue(tag.isPresent());

        final var no_tag = tagService.getTag(not_found);
        assertFalse(no_tag.isPresent());

        verify(tagRepository, times(2)).findById(anyString());
    }
}