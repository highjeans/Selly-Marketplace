package bham.team.team15.services;

import bham.team.team15.entities.Tag;
import bham.team.team15.repositories.TagRepository;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;
import org.springframework.validation.annotation.Validated;

import java.util.Optional;
import java.util.function.Consumer;

@Service
@Validated
public class TagService {
    private final TagRepository tagRepository;
    private final Logger logger = LoggerFactory.getLogger(TagService.class);

    public TagService(TagRepository tagRepository) {
        this.tagRepository = tagRepository;
    }

    /**
     * Note: this is not the desired implementation, spring cannot let you sort by anything but table columns.
     * Even using {@code Sort.sort(Tag.class).by(t -> fun(t))}.
     *
     * @param tag         The tag you want to get recommendations for.
     * @param pageRequest Pagination data, used to "infinitely" scroll the list of tags.
     * @return All tags that start with the input tag, descending popularity.
     */
    public Page<Tag> recommendations(@Valid Tag.TagName tag, Pageable pageRequest) {
        return this.tagRepository.findByTagNameStartsWithOrderByPopularityDesc(tag, pageRequest);
    }

    /**
     * Create a new tag, or if that tag already exists increase its popularity. "This tag has one more use".
     *
     * @param tagName The tag to be registered.
     * @return The popularity of the tag after registering.
     * Note: If a tag was newly created its popularity will be 1.
     */
    @Transactional
    public Long registerTag(@Valid Tag.TagName tagName) {
        final Consumer<Tag> ifFound = tag -> {
            logger.info("Tag already exists: {}", tagName);
            tag.setPopularity(tag.getPopularity() + 1);
        };
        final Runnable ifNotFound = () -> {
            logger.info("Trying to register a new tag: {}", tagName);
            this.tagRepository.save(new Tag(tagName));
        };

        final var mb_tag = this.tagRepository.findById(tagName);
        mb_tag.ifPresentOrElse(ifFound, ifNotFound);
        return mb_tag.map(Tag::getPopularity).orElse(1L);
    }

    /**
     * Decrease the popularity of a tag, deleting it if it reaches zero. "This tag has one less use".
     *
     * @param tagName The name of the tag to be un-registered.
     * @return The popularity of the tag after un-registering.
     * <p>
     * Note: a value of zero may represent "no tag found".
     */
    @Transactional
    public Long unRegisterTag(@Valid Tag.TagName tagName) {
        final Consumer<Tag> ifFound = tag -> {
            if (tag.getPopularity() > 1)
                tag.setPopularity(tag.getPopularity() - 1);
            else
                // Delete tag if it is unused.
                this.tagRepository.delete(tag);
        };
        this.tagRepository.findById(tagName).ifPresentOrElse(ifFound,
                () -> logger.warn("Trying to delete a tag that does not exist: {}", tagName));

        return this.getTag(tagName).map(Tag::getPopularity).orElse(0L);
    }

    public Optional<Tag> getTag(@Valid Tag.TagName tagName) {
        return this.tagRepository.findById(tagName);
    }
}
