package bham.team.team15.controllers;

import bham.team.team15.entities.*;
import bham.team.team15.services.ListingService;
import com.jayway.jsonpath.JsonPath;
import net.minidev.json.JSONArray;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.json.JsonComparator;
import org.springframework.test.json.JsonComparison;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultMatcher;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.function.Function;

import static bham.team.team15.services.ListingService.SearchType.*;
import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ExtendWith(MockitoExtension.class)
class SearchControllerTest {

    @Mock
    private ListingService listingService;
    private MockMvc mockMvc;

    private Listing listing1;
    private Listing listing2;
    private Listing listing3;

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
    void setUp() {
        this.mockMvc = MockMvcBuilders.standaloneSetup(new SearchController(listingService)).build();

        final var usr = new User();
        final var profile = new Profile();
        usr.setProfile(profile);
        listing1 = new Listing(usr, "test1", "Title one", "A description", 3.2);
        listing2 = new Listing(usr, "test2", "Title two", "Another description", 3.2);
        listing3 = new Listing(usr, "test3", "Title three", "Yet another description", 3.2);

        listing1.setSpecifics(List.of());
        listing2.setSpecifics(List.of());
        listing3.setSpecifics(List.of());

        listing1.setPaymentMethods(new HashSet<>());
        listing2.setPaymentMethods(new HashSet<>());
        listing3.setPaymentMethods(new HashSet<>());
    }

    @Test
    void search() throws Exception {
        this.mockMvc.perform(get("/search/invalid/something")).andExpect(status().isBadRequest());

        final var page = PageRequest.of(0, 5);
        // All this just so I can have nice varargs on toPage
        @FunctionalInterface
        interface ToPage extends Function<Listing[], Page<Listing>> {
            @Override
            Page<Listing> apply(Listing... args);
        }
        final ToPage toPage = (Listing... listings) ->
            new PageImpl<>(Arrays.stream(listings).toList(), page, listings.length);

        when(this.listingService.search("o", TITLE, page))
            .thenReturn(toPage.apply(listing1, listing2));
        final var res1 = this.mockMvc.perform(get("/search/title/o"))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString();
        assertEquals("Title one", JsonPath.read(res1, "$.content[0].title").toString());
        assertEquals("Title two", JsonPath.read(res1, "$.content[1].title").toString());

        when(this.listingService.search("another desc", DESCRIPTION, page))
            .thenReturn(toPage.apply(listing2, listing3));
        final var res2 = this.mockMvc.perform(get("/search/description/another desc"))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString();
        assertEquals("Title two", JsonPath.read(res2, "$.content[0].title").toString());
        assertEquals("Title three", JsonPath.read(res2, "$.content[1].title").toString());

        when(this.listingService.search("tag3", TAG, page))
            .thenReturn(toPage.apply(listing1, listing3));
        final var res3 = this.mockMvc.perform(get("/search/Tag/tag3"))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString();
        assertEquals("Title one", JsonPath.read(res3, "$.content[0].title").toString());
        assertEquals("Title three", JsonPath.read(res3, "$.content[1].title").toString());

        when(this.listingService.search("nope", TITLE,page)).thenReturn(toPage.apply());
        when(this.listingService.search("not a description", DESCRIPTION,page)).thenReturn(toPage.apply());
        when(this.listingService.search("nuh-uh", TAG,page)).thenReturn(toPage.apply());
        this.mockMvc.perform(get("/search/title/nope")).andExpect(status().isOk()).andExpect(noContent());
        this.mockMvc.perform(get("/search/description/not a description")).andExpect(status().isOk()).andExpect(noContent());
        this.mockMvc.perform(get("/search/tag/nuh-uh")).andExpect(status().isOk()).andExpect(noContent());
    }
}
