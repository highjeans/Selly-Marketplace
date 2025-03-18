package bham.team.team15.services;

import bham.team.team15.dtos.listing.ListingDTO;
import bham.team.team15.dtos.listing.ListingSpecificDTO;
import bham.team.team15.entities.Listing;
import bham.team.team15.entities.ListingSpecific;
import bham.team.team15.entities.Tag;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.ListingPictureRepository;
import bham.team.team15.repositories.ListingRepository;
import bham.team.team15.repositories.ListingSpecificRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Captor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@SpringBootTest
@ExtendWith(MockitoExtension.class)
class ListingServiceMockedTest {

    private ListingService listingService;

    @Mock
    private ListingRepository listingRepository;
    @Mock
    private ListingSpecificRepository listingSpecificRepository;
    @Mock
    private ListingPictureRepository listingPictureRepository;
    @Mock
    private TagService tagService;
    @Captor
    ArgumentCaptor<Listing> listingCaptor;
    private Listing testListing;

    @BeforeEach
    void setUp() {
        this.listingService = new ListingService(this.listingRepository, this.listingSpecificRepository, this.tagService);
        this.testListing = new Listing(new User(), "apubid", "title", "desc", 9.4);
        final var specific1 = new ListingSpecific(this.testListing, "key", "value");
        final var specific2 = new ListingSpecific(this.testListing, "another key", "another value");
        final var specifics = new ArrayList<ListingSpecific>();
        specifics.add(specific1);
        specifics.add(specific2);
        this.testListing.setSpecifics(specifics);
        final var tag1 = new Tag("tag1");
        tag1.setPopularity(20L);
        final var tag2 = new Tag("tag2");
        tag2.setPopularity(30L);
        final var tagSet = new HashSet<Tag>();
        tagSet.add(tag1);
        tagSet.add(tag2);
        this.testListing.setTags(tagSet);
    }

    @Test
    void getListing() {
        final Listing listing = new Listing(new User(), "apubid", "title", "desc", 9.4);
        final Listing listing2 = new Listing(new User(), "pubid2", "title2", "a desc", 0.3);
        when(listingRepository.findByPublicId("apubid")).thenReturn(Optional.of(listing));
        when(listingRepository.findByPublicId("pubid2")).thenReturn(Optional.of(listing2));

        var got = this.listingService.getListing("apubid");
        assertTrue(got.isPresent());
        assertEquals("apubid", got.get().getPublicId());
        assertEquals("title", got.get().getTitle());
        assertEquals("desc", got.get().getDescription());
        assertEquals(9.4, got.get().getAskingPrice());

        got = this.listingService.getListing("pubid2");
        assertTrue(got.isPresent());
        assertEquals("pubid2", got.get().getPublicId());
        assertEquals("title2", got.get().getTitle());
        assertEquals("a desc", got.get().getDescription());
        assertEquals(0.3, got.get().getAskingPrice());

        verify(listingRepository, times(1)).findByPublicId("apubid");
        verify(listingRepository, times(1)).findByPublicId("pubid2");
    }

    @Test
    void createListing() {
        final var listing = new ListingDTO(
                "title",
                "desc",
                9.4,
                new ArrayList<>(),
                new ArrayList<>(),
                new ArrayList<>()
        );

        final var listing2 = new ListingDTO(
                "title2",
                "desc2",
                0.3,
                new ArrayList<>(List.of(
                        new ListingSpecificDTO("key", "value")
                )),
                new ArrayList<>(Arrays.asList("tag1", "tag2")),
                new ArrayList<>()
        );

        final var tag1 = new Tag("tag1");
        tag1.setPopularity(20L);

        final var tag2 = new Tag("tag2");
        tag2.setPopularity(30L);

        when(tagService.getTag("tag1")).thenReturn(Optional.of(tag1));
        when(tagService.getTag("tag2")).thenReturn(Optional.of(tag2));

        final var created = this.listingService.createListing(new User(), listing);
        assertEquals(6, created.getPublicId().length());
        assertEquals("title", created.getTitle());
        assertEquals("desc", created.getDescription());
        assertEquals(9.4, created.getAskingPrice());
        assertEquals(0, created.getSpecifics().size());
        assertEquals(0, created.getTags().size());

        final var created2 = this.listingService.createListing(new User(), listing2);
        assertEquals(6, created2.getPublicId().length());
        assertEquals("title2", created2.getTitle());
        assertEquals("desc2", created2.getDescription());
        assertEquals(0.3, created2.getAskingPrice());
        assertEquals(1, created2.getSpecifics().size());
        assertTrue(created2.getSpecifics().stream().anyMatch(spec ->
                spec.getListing() == created2
                        && spec.getName().equals("key")
                        && spec.getValue().equals("value")
        ));
        assertEquals(2, created2.getTags().size());
        assertTrue(created2.hasTagName("tag1"));
        assertTrue(created2.hasTagName("tag2"));

        verify(tagService, times(1)).registerTag("tag1");
        verify(tagService, times(1)).registerTag("tag2");
        verify(listingRepository, times(2)).save(any(Listing.class));
    }

    @Test
    void updateListing() {
        final var tag1 = new Tag("tag1");
        tag1.setPopularity(20L);
        when(this.listingRepository.findByPublicId("apubid")).thenReturn(Optional.of(this.testListing));
        when(this.tagService.getTag("tag1")).thenReturn(Optional.of(tag1));
        when(this.tagService.getTag("tag3")).thenReturn(Optional.of(new Tag("tag3")));

        final var listing = new ListingDTO(
                "title",
                "desc",
                9.4,
                new ArrayList<>(),
                new ArrayList<>(
                        Arrays.asList("tag1", "tag3")
                ),
                new ArrayList<>()
        );

        assertThrows(RuntimeException.class, () -> this.listingService.updateListing("anothe", new ListingDTO(
                "new title",
                "new desc",
                94.0,
                new ArrayList<>(),
                new ArrayList<>(),
                new ArrayList<>()
        )));
        this.listingService.updateListing("apubid", listing);

        verify(this.listingRepository, times(1)).findByPublicId("apubid");
        verify(this.listingRepository, times(1)).findByPublicId("anothe");
        verify(this.listingRepository, times(1)).save(listingCaptor.capture());
        verify(this.tagService, times(1)).registerTag("tag3");
        verify(this.tagService, times(1)).unRegisterTag("tag2");

        final var updated = listingCaptor.getValue();
        assertEquals("new title", updated.getTitle());
        assertEquals("new desc", updated.getDescription());
        assertEquals(94.0, updated.getAskingPrice());
        assertEquals(0, updated.getSpecifics().size());
        assertEquals(2, updated.getTags().size());
        assertTrue(updated.hasTagName("tag1"));
        assertFalse(updated.hasTagName("tag2"));
        assertTrue(updated.hasTagName("tag3"));

    }

    @Test
    void deleteListing() {
        assertThrows(RuntimeException.class, () -> this.listingService.deleteListing("anothe"));

        when(this.listingRepository.findByPublicId("apubid")).thenReturn(Optional.of(this.testListing));
        this.listingService.deleteListing("apubid");

        verify(this.listingRepository, times(1)).findByPublicId("anothe");
        verify(this.listingRepository, times(1)).findByPublicId("apubid");
        verify(this.tagService,times(1)).unRegisterTag("tag1");
        verify(this.tagService,times(1)).unRegisterTag("tag2");
    }

    @Test
    void searchSelection() {
        assertNull(ListingService.searchTypeConverter.convert("invalid search type!"));
        assertEquals(ListingService.SearchType.TITLE, ListingService.searchTypeConverter.convert("tItLe"));
        assertEquals(ListingService.SearchType.DESCRIPTION, ListingService.searchTypeConverter.convert("DescriPTION"));
        assertEquals(ListingService.SearchType.TAG, ListingService.searchTypeConverter.convert("tAg"));

        when(this.listingRepository.findByTitleContainingIgnoreCase(anyString(), any(Pageable.class)))
                .thenReturn(Page.empty());
        when(this.listingRepository.findByDescriptionContainingIgnoreCase(anyString(), any(Pageable.class)))
                .thenReturn(Page.empty());
        when(this.listingRepository.findByTags_NameContains(anyString(), any(Pageable.class)))
                .thenReturn(Page.empty());

        this.listingService.search("", ListingService.SearchType.TITLE, Pageable.unpaged());
        this.listingService.search("", ListingService.SearchType.DESCRIPTION, Pageable.unpaged());
        this.listingService.search("", ListingService.SearchType.TAG, Pageable.unpaged());

        verify(listingRepository, times(1))
                .findByTitleContainingIgnoreCase(anyString(), any(Pageable.class));
        verify(listingRepository, times(1))
                .findByDescriptionContainingIgnoreCase(anyString(), any(Pageable.class));
        verify(listingRepository, times(1))
                .findByTags_NameContains(anyString(), any(Pageable.class));
    }
}
