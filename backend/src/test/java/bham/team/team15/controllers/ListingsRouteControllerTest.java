package bham.team.team15.controllers;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.ListingSpecific;
import bham.team.team15.entities.Tag;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.*;
import bham.team.team15.services.ListingPictureService;
import bham.team.team15.services.ListingService;
import bham.team.team15.services.TagService;
import com.jayway.jsonpath.JsonPath;
import jakarta.transaction.Transactional;
import net.minidev.json.JSONArray;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.json.JsonComparator;
import org.springframework.test.json.JsonComparison;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultMatcher;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.Arrays;
import java.util.HashSet;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class ListingsRouteControllerTest {

    @Autowired
    private ListingsRouteController controller;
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
    private MockMvc mockMvc;


    private static ResultMatcher noContent() {
        final JsonComparator comp = (a, b) -> {
            final JSONArray contA = JsonPath.read(a, "$.content");
            final JSONArray contB = JsonPath.read(b, "$.content");
            if (contA.size() != contB.size())
                return JsonComparison.mismatch("The length of the content array is different.");
            return JsonComparison.match();
        };
        return content().json("{content: [], totalElements: 0, numberOfElements: 0}", comp);
    }

    @BeforeEach
    @Transactional
    void setUp() {
        final var service = new ListingService(this.listingRepository, this.listingSpecificRepository, new TagService(this.tagRepository), this.listingPictureRepository);
        this.controller = new ListingsRouteController(this.userRepository, service);

        this.mockMvc = MockMvcBuilders.standaloneSetup(this.controller).build();

        this.userRepository.deleteAll();
        final var usr = this.userRepository.save(new User());

        this.tagRepository.clear();
        this.listingRepository.deleteAll();

        //this.listingRepository.findAll().forEach(listing -> service.deleteListing(listing.getPublicId()));

        final var tag1 = this.tagRepository.save(new Tag("tag1"));
        final var tag2 = this.tagRepository.save(new Tag("tag2"));
        final var tag3 = this.tagRepository.save(new Tag("tag3"));

        final var listing1 = new Listing(usr, "pubid1", "Title one", "A description", 3.2);
        final var listing2 = new Listing(usr, "pubid2", "Title two", "Another description", 3.2);
        final var listing3 = new Listing(usr, "pubid3", "Title three", "Yet another description", 3.2);
        listing1.setTags(new HashSet<>(Arrays.asList(tag1, tag3)));
        listing2.setTags(new HashSet<>(Arrays.asList(tag1, tag2)));
        listing3.setTags(new HashSet<>(Arrays.asList(tag2, tag3)));
        listing1.setSpecifics(List.of());
        listing2.setSpecifics(List.of());
        listing3.setSpecifics(List.of());
        listing1.setPaymentMethods(new HashSet<>());
        listing2.setPaymentMethods(new HashSet<>());
        listing3.setPaymentMethods(new HashSet<>());
        this.listingRepository.saveAll(Arrays.asList(listing1, listing2, listing3));
    }

    @Test
    void createListing() {
    }

    @Test
    void getListing() {
    }

    @Test
    void updateListing() {
    }

    @Test
    void deleteListing() {
    }

    @Test
    @Transactional
    void search() throws Exception {
        this.mockMvc.perform(get("/listings/invalid/something")).andExpect(status().isBadRequest());

        final var res1 = this.mockMvc.perform(get("/listings/title/o"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        assertEquals("Title one", JsonPath.read(res1, "$.content[0].title").toString());
        assertEquals("Title two", JsonPath.read(res1, "$.content[1].title").toString());

        final var res2 = this.mockMvc.perform(get("/listings/description/another desc"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        assertEquals("Title two", JsonPath.read(res2, "$.content[0].title").toString());
        assertEquals("Title three", JsonPath.read(res2, "$.content[1].title").toString());

        final var res3 = this.mockMvc.perform(get("/listings/Tag/tag3"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        assertEquals("Title one", JsonPath.read(res3, "$.content[0].title").toString());
        assertEquals("Title three", JsonPath.read(res3, "$.content[1].title").toString());

        this.mockMvc.perform(get("/listings/title/nope")).andExpect(status().isOk()).andExpect(noContent());
        this.mockMvc.perform(get("/listings/description/not a description")).andExpect(status().isOk()).andExpect(noContent());
        this.mockMvc.perform(get("/listings/tag/nuh-hu")).andExpect(status().isOk()).andExpect(noContent());
    }
}
