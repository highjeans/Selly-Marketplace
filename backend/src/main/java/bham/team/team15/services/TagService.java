package bham.team.team15.services;

import bham.team.team15.entities.Tag;
import bham.team.team15.repositories.TagRepository;
import org.hibernate.exception.ConstraintViolationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;

import java.util.Optional;
import java.util.function.Consumer;

@Service
public class TagService {
    private final TagRepository tagRepository;
    private final Logger logger = LoggerFactory.getLogger(TagService.class);

    public TagService(TagRepository tagRepository) {
        this.tagRepository = tagRepository;
    }

    /**
     * Note: this is not the desired implementation, spring cannot let you sort by anything but table columns.
     * Even using {@code Sort.sort(Tag.class).by(t -> fun(t))}.
     * @param tag The tag you want to get recommendations for.
     * @param pageRequest Pagination data, used to "infinitely" scroll the list of tags.
     * @return All tags that start with the input tag, descending popularity.
     */
    public Page<Tag> recommendations(Tag tag, PageRequest pageRequest) {
        return this.tagRepository.findByTagNameStartsWithIgnoreCaseOrderByPopularityDesc(tag.getTagName(), pageRequest);
    }

    public void registerTag(String tagName) {
        final Consumer<Tag> ifFound = tag -> {
            logger.info("Tag already exists: {}", tagName);
            tag.setPopularity(tag.getPopularity() + 1);
        };
        final Runnable ifNotFound = () -> {
            try {
                logger.info("Trying to register a new tag: {}", tagName);
                this.tagRepository.save(new Tag(tagName));
            } catch (ConstraintViolationException ignored) {
                // If the tag name was invalid.
                logger.error("{} is not a valid tag name.", tagName);
            }
        };
        this.tagRepository.findById(tagName).ifPresentOrElse(ifFound, ifNotFound);
    }

    public void unRegisterTag(String tagName) {
        final Consumer<Tag> ifFound = tag -> {
            if (tag.getPopularity() > 1)
                tag.setPopularity(tag.getPopularity() - 1);
            else
                // Delete tag if it is unused.
                this.tagRepository.delete(tag);
        };
        this.tagRepository.findById(tagName).ifPresentOrElse(ifFound,
                () -> logger.warn("Trying to delete a tag that does not exist: {}", tagName));
    }

    public Optional<Tag> getTag(String tagName) {
        return this.tagRepository.findById(tagName);
    }
}
