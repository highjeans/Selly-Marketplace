package bham.team.team15.services;

import bham.team.team15.entities.Tag;
import bham.team.team15.repositories.TagRepository;
import org.hibernate.exception.ConstraintViolationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;

import java.util.function.Function;

@Service
public class TagService {
    final TagRepository tagRepository;
    final Logger logger = LoggerFactory.getLogger(TagService.class);

    public TagService(TagRepository tagRepository) {
        this.tagRepository = tagRepository;
    }

    public void pruneTags() {
        this.tagRepository
                .deleteTagsByPopularityLessThan(1L)
                .forEachRemaining(d -> logger.info("Pruned tag: {}", d.getTagName()));
    }

    public Page<Tag> recommendations(Tag tag, PageRequest pageRequest) {
        // Function to get the distance to the input tag.
        final Function<Tag, Integer> distanceToQuery = t -> tag.levenshteinDistance(tag);

        // Sort by distance and then popularity.
        final var typedSort = Sort.sort(Tag.class);
        final var sortingStrategy = typedSort.by(distanceToQuery).ascending()
                .and(typedSort.by(Tag::getPopularity).descending());

        // Extend the existing page request to sort like this.
        final var pageRequestSorted = pageRequest.withSort(sortingStrategy);

        // Get all tags, sorted as intended and paged as given by the input.
        return this.tagRepository.findAll(pageRequestSorted);
    }

    public void registerTag(String tagName) {
        if (this.tagRepository.existsByTagName(tagName)) {
            logger.info("Tag already exists: {}", tagName);
            // Through JPA magic this alters the data on the table?
            this.tagRepository.findById(tagName)
                    .ifPresent(tag -> tag.setPopularity(tag.getPopularity() + 1));
            return;
        }

        try {
            this.tagRepository.save(new Tag(tagName));
        } catch (ConstraintViolationException e) {
            logger.error("{} is an invalid tag name.", tagName);
        }
    }
}
