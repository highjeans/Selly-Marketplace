package bham.team.team15.controllers;

import bham.team.team15.entities.Tag;
import bham.team.team15.services.TagService;
import jakarta.validation.ConstraintViolationException;
import jakarta.validation.constraints.PositiveOrZero;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

/**
 * The recommendation route may be the only used routes since the other features of {@link TagService} would
 * be more often used as parts of other services.
 */
@RestController
@Validated
@RequestMapping(Tag.TagName.TAG_PARAM_NAME)
public class TagController {
    private final TagService tagService;

    private final Logger logger = LoggerFactory.getLogger(TagController.class);

    public TagController(TagService tagService) {
        this.tagService = tagService;
    }

    /**
     * @return The regex used to validate tag names.
     * Fetched as part of the frontend for the tag entity so that it can be re-used for the front-end.
     */
    @GetMapping(value = "/regex")
    public String tagNameRegex() {
        return Tag.TagName.TAG_NAME_REGEX;
    }

    @GetMapping(value = "/complete/")
    public ResponseEntity<Page<Tag>> recommendations(
            @RequestParam(Tag.TagName.TAG_PARAM_NAME) Tag.TagName tag,
            @PositiveOrZero @RequestParam(value = "pageLen", required = false, defaultValue = "5") int count,
            @PositiveOrZero @RequestParam(value = "page", required = false, defaultValue = "0") int offset
    ) {
        try {
            final var tags = this.tagService.recommendations(tag, PageRequest.of(offset, count));
            return ResponseEntity.ok(tags);
        } catch (ConstraintViolationException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage());
        }
    }

    /**
     * Prefer to use a {@link TagService} (autowired in) over this route.
     */
    @PostMapping(value = "/register/")
    public ResponseEntity<Long> register(@RequestParam(Tag.TagName.TAG_PARAM_NAME) Tag.TagName tag) {
        try {
            logger.info("Registering new tag: {}", tag);
            final var popularity = this.tagService.registerTag(tag);
            return ResponseEntity.status(popularity == 1L ? HttpStatus.CREATED : HttpStatus.OK).body(popularity);
        } catch (ConstraintViolationException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage());
        }
    }

    /**
     * Prefer to use a {@link TagService} (autowired in) over this route.
     */
    @DeleteMapping(value = "/unregister/")
    public ResponseEntity<Long> unRegister(@RequestParam(Tag.TagName.TAG_PARAM_NAME) Tag.TagName tag) {
        try {
            final var popularity = this.tagService.unRegisterTag(tag);
            return ResponseEntity.status(popularity == 0 ? HttpStatus.NO_CONTENT : HttpStatus.OK).body(popularity);
        } catch (ConstraintViolationException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage());
        }
    }
}
