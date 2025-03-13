package bham.team.team15.services;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.Tag;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.*;
import jakarta.transaction.Transactional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.Pageable;

import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.function.BiFunction;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
public class ListingServiceUnMockedTest {

    private ListingService listingService;

    @Autowired
    private ListingRepository listingRepository;
    @Autowired
    private ListingSpecificRepository listingSpecificRepository;
    @Autowired
    private ListingPictureRepository listingPictureRepository;
    @Autowired
    private TagRepository tagRepository;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private ProfileRepository profileRepository;

    @BeforeEach
    @Transactional
    void setup() {
        this.listingService = new ListingService(this.listingRepository, this.listingSpecificRepository, new TagService(this.tagRepository), this.listingPictureRepository);
        this.tagRepository.clear();
        this.profileRepository.deleteAll(); // TODO: Replace with proper cascading!
        this.userRepository.deleteAll();
        final var usr = this.userRepository.save(new User());

        final var tag1 = this.tagRepository.save(new Tag("tag1"));
        final var tag2 = this.tagRepository.save(new Tag("tag2"));
        final var tag3 = this.tagRepository.save(new Tag("tag3"));

        final var listing1 = new Listing(usr, "pubid1", "Title one", "A description", 3.2);
        final var listing2 = new Listing(usr, "pubid2", "Title two", "Another description", 3.2);
        final var listing3 = new Listing(usr, "pubid3", "Title three", "Yet Another description", 3.2);
        listing1.setTags(new HashSet<>(Arrays.asList(tag1, tag3)));
        listing2.setTags(new HashSet<>(Arrays.asList(tag1, tag2)));
        listing3.setTags(new HashSet<>(Arrays.asList(tag2, tag3)));

        this.listingRepository.save(listing1);
        this.listingRepository.save(listing2);
        this.listingRepository.save(listing3);
    }

    @Test
    @Transactional
    void search() {
        final BiFunction<String, List<Listing>, Boolean> hasPubId = (pubid, res) ->
                this.listingRepository.findByPublicId(pubid).map(res::contains).orElse(false);

        final var res1 = this.listingService
                .search("o", ListingService.SearchType.TITLE, Pageable.ofSize(3))
                .getContent();
        assertEquals(2, res1.size());
        assertTrue(hasPubId.apply("pubid1", res1));
        assertTrue(hasPubId.apply("pubid2", res1));

        final var res2 = this.listingService
                .search("another", ListingService.SearchType.DESCRIPTION, Pageable.ofSize(3))
                .getContent();
        assertEquals(2, res2.size());
        assertTrue(hasPubId.apply("pubid2", res2));
        assertTrue(hasPubId.apply("pubid3", res2));

        final var res3 = this.listingService
                .search("tag3", ListingService.SearchType.TAG, Pageable.ofSize(3))
                .getContent();
        assertEquals(2, res3.size());
        assertTrue(hasPubId.apply("pubid1", res3));
        assertTrue(hasPubId.apply("pubid3", res3));
    }

    @Test
    void findAll() {
        final var all = this.listingService.findAll(Pageable.unpaged()).getContent();
        final var unique = all.stream().map(Listing::getPublicId).collect(Collectors.toSet());
        assertEquals(all.size(), unique.size());
        assertTrue(unique.containsAll(Arrays.asList("pubid1", "pubid2", "pubid3")));
    }
}
