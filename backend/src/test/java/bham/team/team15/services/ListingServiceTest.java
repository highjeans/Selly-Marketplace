package bham.team.team15.services;

import bham.team.team15.transfer.dtos.listing.ListingDTO;
import bham.team.team15.transfer.dtos.listing.ListingSpecificDTO;
import bham.team.team15.entities.Listing;
import bham.team.team15.entities.ListingSpecific;
import bham.team.team15.entities.Tag;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.ListingRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Captor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.util.*;
import java.util.function.BiPredicate;
import java.util.function.Function;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ListingServiceTest {

    private ListingService listingService;

    @Mock
    private ListingRepository listingRepository;
    @Mock
    private TagService tagService;
    @Captor
    ArgumentCaptor<Listing> listingCaptor;
    private Listing testListing;

    @BeforeEach
    void setUp() {
        this.listingService = new ListingService(this.listingRepository, this.tagService);
        this.testListing = new Listing(new User(), "test1", "title", "desc", 9.4);
        final var specific1 = new ListingSpecific(this.testListing, "key", "value");
        final var specific2 = new ListingSpecific(this.testListing, "test2r key", "test2r value");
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
        this.testListing.setListingPictures(new HashSet<>());
        this.testListing.setPaymentMethods(new HashSet<>());
    }

    @Test
    void getListing() {
        final Listing listing = new Listing(new User(), "test1", "title", "desc", 9.4);
        final Listing listing2 = new Listing(new User(), "test2", "title2", "a desc", 0.3);
        when(listingRepository.findByPublicId("test1")).thenReturn(Optional.of(listing));
        when(listingRepository.findByPublicId("test2")).thenReturn(Optional.of(listing2));

        var got = this.listingService.getListing("test1");
        assertTrue(got.isPresent());
        assertEquals("test1", got.get().getPublicId());
        assertEquals("title", got.get().getTitle());
        assertEquals("desc", got.get().getDescription());
        assertEquals(9.4, got.get().getAskingPrice());

        got = this.listingService.getListing("test2");
        assertTrue(got.isPresent());
        assertEquals("test2", got.get().getPublicId());
        assertEquals("title2", got.get().getTitle());
        assertEquals("a desc", got.get().getDescription());
        assertEquals(0.3, got.get().getAskingPrice());

        verify(listingRepository, times(1)).findByPublicId("test1");
        verify(listingRepository, times(1)).findByPublicId("test2");
    }

    @Test
    void createListing() {
        final var vm = new ListingDTO();
        vm.setTitle("title");
        vm.setDescription("desc");
        vm.setAskingPrice(9.4);
        vm.setSpecifics(new ArrayList<>());
        vm.setTags(new ArrayList<>());
        vm.setPaymentMethods(new ArrayList<>());

        final var vm2 = new ListingDTO();
        vm2.setTitle("title2");
        vm2.setDescription("desc2");
        vm2.setAskingPrice(0.3);
        final var specificsVM = new ArrayList<ListingSpecificDTO>();
        specificsVM.add(new ListingSpecificDTO("key", "value"));
        vm2.setSpecifics(specificsVM);
        vm2.setTags(Arrays.asList("tag1", "tag2"));
        vm2.setPaymentMethods(new ArrayList<>());

        final var tag1 = new Tag("tag1");
        tag1.setPopularity(20L);
        final var tag2 = new Tag("tag2");
        tag2.setPopularity(30L);

        when(tagService.getTag("tag1")).thenReturn(Optional.of(tag1));
        when(tagService.getTag("tag2")).thenReturn(Optional.of(tag2));

        final var created = this.listingService.createListing(new User(), vm);
        assertEquals(6, created.getPublicId().length());
        assertEquals("title", created.getTitle());
        assertEquals("desc", created.getDescription());
        assertEquals(9.4, created.getAskingPrice());
        assertEquals(0, created.getSpecifics().size());
        assertEquals(0, created.getTags().size());

        final var created2 = this.listingService.createListing(new User(), vm2);
        assertEquals(6, created2.getPublicId().length());
        assertEquals("title2", created2.getTitle());
        assertEquals("desc2", created2.getDescription());
        assertEquals(0.3, created2.getAskingPrice());
        assertEquals(1, created2.getSpecifics().size());
        assertTrue(created2.getSpecifics().stream().anyMatch(spec -> spec.getListing() == created2
                && spec.getName().equals("key")
                && spec.getValue().equals("value")));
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
        when(this.listingRepository.findByPublicId("test1")).thenReturn(Optional.of(this.testListing));
        when(this.tagService.getTag("tag1")).thenReturn(Optional.of(tag1));
        when(this.tagService.getTag("tag3")).thenReturn(Optional.of(new Tag("tag3")));

        final var vm = new ListingDTO();
        vm.setTitle("new title");
        vm.setDescription("new desc");
        vm.setAskingPrice(94.0);
        vm.setSpecifics(new ArrayList<>());
        vm.setTags(Arrays.asList("tag1", "tag3"));
        vm.setPaymentMethods(new ArrayList<>());

        assertThrows(RuntimeException.class, () -> this.listingService.updateListing("test2", new ListingDTO()));
        this.listingService.updateListing("test1", vm);

        verify(this.listingRepository, times(1)).findByPublicId("test1");
        verify(this.listingRepository, times(1)).findByPublicId("test2");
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
        assertThrows(RuntimeException.class, () -> this.listingService.deleteListing("test2"));

        when(this.listingRepository.findByPublicId("test1")).thenReturn(Optional.of(this.testListing));
        this.listingService.deleteListing("test1");

        verify(this.listingRepository, times(1)).findByPublicId("test2");
        verify(this.listingRepository, times(1)).findByPublicId("test1");
        verify(this.tagService, times(1)).unRegisterTag("tag1");
        verify(this.tagService, times(1)).unRegisterTag("tag2");
    }

    @Test
    void searchSelection() {
        assertNull(ListingService.searchTypeConverter.convert("invalid search type!"));
        assertEquals(ListingService.SearchType.TITLE, ListingService.searchTypeConverter.convert("tItLe"));
        assertEquals(ListingService.SearchType.DESCRIPTION, ListingService.searchTypeConverter.convert("Description"));
        assertEquals(ListingService.SearchType.TAG, ListingService.searchTypeConverter.convert("tAg"));

        when(this.listingRepository.findByTitleContainingIgnoreCaseAndIsSoldFalse(anyString(), any(Pageable.class)))
                .thenReturn(Page.empty());
        when(this.listingRepository.findByDescriptionContainingIgnoreCaseAndIsSoldFalse(anyString(), any(Pageable.class)))
                .thenReturn(Page.empty());
        when(this.listingRepository.findByTags_NameContainsAndIsSoldFalse(anyString(), any(Pageable.class)))
                .thenReturn(Page.empty());

        this.listingService.search("", ListingService.SearchType.TITLE, Pageable.unpaged());
        this.listingService.search("", ListingService.SearchType.DESCRIPTION, Pageable.unpaged());
        this.listingService.search("", ListingService.SearchType.TAG, Pageable.unpaged());

        verify(listingRepository, times(1))
                .findByTitleContainingIgnoreCaseAndIsSoldFalse(anyString(), any(Pageable.class));
        verify(listingRepository, times(1))
                .findByDescriptionContainingIgnoreCaseAndIsSoldFalse(anyString(), any(Pageable.class));
        verify(listingRepository, times(1))
                .findByTags_NameContainsAndIsSoldFalse(anyString(), any(Pageable.class));
    }

    @Test
    void findAll() {
        ArgumentCaptor<Pageable> captor = ArgumentCaptor.forClass(Pageable.class);
        when(this.listingRepository.findByIsSoldFalse(Pageable.unpaged()))
                .thenReturn(new PageImpl<>(List.of(this.testListing), Pageable.unpaged(), 1));
        final var results = this.listingService.findAll(Pageable.unpaged());
        assertEquals(List.of(this.testListing), results.getContent());

        verify(this.listingRepository, times(1)).findByIsSoldFalse(captor.capture());
        assertEquals(Pageable.unpaged(), captor.getValue());
    }

    @Test
    void search() {
        final Listing xbox = new Listing(null, "test1", "Xbox 360", "Xbox 360 games console", 75);
        final Listing ps3 = new Listing(null, "test2", "Playstation 3", "Games console ps3", 85.5);

        final BiPredicate<Listing, Page<Listing>> containsListing = (listing, page) -> page.getContent().stream()
                .map(Listing::getPublicId).anyMatch(id -> id.equals(listing.getPublicId()));

        // All this just so I can have nice varargs on toPage
        @FunctionalInterface
        interface ToPage extends Function<Listing[], Page<Listing>> {
            @Override
            Page<Listing> apply(Listing... args);
        }
        final ToPage toPage = (Listing... listings) -> new PageImpl<>(Arrays.stream(listings).toList(),
                Pageable.unpaged(), listings.length);

        // Title tests
        when(this.listingRepository.findByTitleContainingIgnoreCaseAndIsSoldFalse("xbox", PageRequest.of(0, 3)))
                .thenReturn(toPage.apply(xbox));
        when(this.listingRepository.findByTitleContainingIgnoreCaseAndIsSoldFalse("3 lions", PageRequest.of(0, 3)))
                .thenReturn(toPage.apply(ps3, xbox));
        when(this.listingRepository.findByTitleContainingIgnoreCaseAndIsSoldFalse("3 lions", PageRequest.of(0, 1)))
                .thenReturn(toPage.apply(ps3));
        when(this.listingRepository.findByTitleContainingIgnoreCaseAndIsSoldFalse("3 lions", PageRequest.of(1, 10)))
                .thenReturn(toPage.apply(xbox));
        when(this.listingRepository.findByTitleContainingIgnoreCaseAndIsSoldFalse("fort", Pageable.unpaged()))
                .thenReturn(Page.empty());

        var results = this.listingService.search("xbox", ListingService.SearchType.TITLE, PageRequest.of(0, 3));
        assertTrue(containsListing.test(xbox, results));
        assertFalse(containsListing.test(ps3, results));
        results = this.listingService.search("3 lions", ListingService.SearchType.TITLE, PageRequest.of(0, 3));
        assertTrue(containsListing.test(xbox, results));
        assertTrue(containsListing.test(ps3, results));
        results = this.listingService.search("3 lions", ListingService.SearchType.TITLE, PageRequest.of(0, 1));
        assertTrue(containsListing.test(ps3, results));
        assertFalse(containsListing.test(xbox, results));
        results = this.listingService.search("3 lions", ListingService.SearchType.TITLE, PageRequest.of(1, 10));
        assertTrue(containsListing.test(xbox, results));
        assertFalse(containsListing.test(ps3, results));
        results = this.listingService.search("fort", ListingService.SearchType.TITLE, Pageable.unpaged());
        assertFalse(containsListing.test(xbox, results));
        assertFalse(containsListing.test(ps3, results));

        verify(this.listingRepository, times(5)).findByTitleContainingIgnoreCaseAndIsSoldFalse(anyString(), any(Pageable.class));

        // Description tests
        when(this.listingRepository.findByDescriptionContainingIgnoreCaseAndIsSoldFalse("console", Pageable.unpaged()))
                .thenReturn(toPage.apply(xbox, ps3));
        when(this.listingRepository.findByDescriptionContainingIgnoreCaseAndIsSoldFalse("console", PageRequest.of(0, 1)))
                .thenReturn(toPage.apply(ps3));
        when(this.listingRepository.findByDescriptionContainingIgnoreCaseAndIsSoldFalse("console", PageRequest.of(1, 1)))
                .thenReturn(toPage.apply(xbox));
        when(this.listingRepository.findByDescriptionContainingIgnoreCaseAndIsSoldFalse("p", Pageable.unpaged()))
                .thenReturn(toPage.apply(ps3));
        when(this.listingRepository.findByDescriptionContainingIgnoreCaseAndIsSoldFalse("60", Pageable.unpaged()))
                .thenReturn(toPage.apply(xbox));
        when(this.listingRepository.findByDescriptionContainingIgnoreCaseAndIsSoldFalse("fort", Pageable.unpaged()))
                .thenReturn(Page.empty());

        results = this.listingService.search("console", ListingService.SearchType.DESCRIPTION, Pageable.unpaged());
        assertTrue(containsListing.test(xbox, results));
        assertTrue(containsListing.test(ps3, results));
        results = this.listingService.search("p", ListingService.SearchType.DESCRIPTION, Pageable.unpaged());
        assertFalse(containsListing.test(xbox, results));
        assertTrue(containsListing.test(ps3, results));
        results = this.listingService.search("60", ListingService.SearchType.DESCRIPTION, Pageable.unpaged());
        assertTrue(containsListing.test(xbox, results));
        assertFalse(containsListing.test(ps3, results));
        results = this.listingService.search("fort", ListingService.SearchType.DESCRIPTION, Pageable.unpaged());
        assertFalse(containsListing.test(xbox, results));
        assertFalse(containsListing.test(ps3, results));
        results = this.listingService.search("console", ListingService.SearchType.DESCRIPTION, PageRequest.of(0, 1));
        assertFalse(containsListing.test(xbox, results));
        assertTrue(containsListing.test(ps3, results));
        results = this.listingService.search("console", ListingService.SearchType.DESCRIPTION, PageRequest.of(1, 1));
        assertTrue(containsListing.test(xbox, results));
        assertFalse(containsListing.test(ps3, results));

        verify(this.listingRepository, times(6)).findByDescriptionContainingIgnoreCaseAndIsSoldFalse(anyString(),
                any(Pageable.class));

        // Tag tests
        when(this.listingRepository.findByTags_NameContainsAndIsSoldFalse("gaming", Pageable.unpaged()))
                .thenReturn(toPage.apply(xbox, ps3));
        when(this.listingRepository.findByTags_NameContainsAndIsSoldFalse("xbox", Pageable.unpaged()))
                .thenReturn(toPage.apply(xbox));
        when(this.listingRepository.findByTags_NameContainsAndIsSoldFalse("ps3", Pageable.unpaged()))
                .thenReturn(toPage.apply(ps3));
        when(this.listingRepository.findByTags_NameContainsAndIsSoldFalse("fort", Pageable.unpaged()))
                .thenReturn(toPage.apply());

        results = this.listingService.search("gaming", ListingService.SearchType.TAG, Pageable.unpaged());
        assertTrue(containsListing.test(xbox, results));
        assertTrue(containsListing.test(ps3, results));
        results = this.listingService.search("xbox", ListingService.SearchType.TAG, Pageable.unpaged());
        assertTrue(containsListing.test(xbox, results));
        assertFalse(containsListing.test(ps3, results));
        results = this.listingService.search("ps3", ListingService.SearchType.TAG, Pageable.unpaged());
        assertFalse(containsListing.test(xbox, results));
        assertTrue(containsListing.test(ps3, results));
        results = this.listingService.search("fort", ListingService.SearchType.TAG, Pageable.unpaged());
        assertFalse(containsListing.test(xbox, results));
        assertFalse(containsListing.test(ps3, results));

        verify(listingRepository, times(4)).findByTags_NameContainsAndIsSoldFalse(anyString(), any(Pageable.class));

    }
}
