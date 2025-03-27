package bham.team.team15.controllers;

import bham.team.team15.entities.Tag;
import bham.team.team15.services.TagService;
import jakarta.validation.constraints.PositiveOrZero;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

/**
 * The recommendation route may be the only used routes since the other features
 * of {@link TagService} would
 * be more often used as parts of other services.
 */
@RestController
@Validated
@RequestMapping("tag")
public class TagController {
    private final TagService tagService;

    public TagController(TagService tagService) {
        this.tagService = tagService;
    }

    /**
     * @return The regex used to validate tag names.
     *         Fetched as part of the frontend for the tag entity so that it can be
     *         re-used for the front-end.
     */
    @SuppressWarnings("SameReturnValue")
    @GetMapping(value = "/regex")
    public String tagNameRegex() {
        return Tag.TAG_NAME_REGEX;
    }

    @GetMapping(value = "/complete/{tag}")
    public ResponseEntity<Page<Tag>> recommendations(
            @PathVariable("tag") String tag,
            @PositiveOrZero @RequestParam(value = "pageLen", required = false, defaultValue = "5") int count,
            @PositiveOrZero @RequestParam(value = "page", required = false, defaultValue = "0") int offset) {
        final var tags = this.tagService.recommendations(tag, PageRequest.of(offset, count));
        return ResponseEntity.ok(tags);
    }
}
