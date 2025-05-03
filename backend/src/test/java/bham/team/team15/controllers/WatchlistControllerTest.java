package bham.team.team15.controllers;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.Profile;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.ListingRepository;
import bham.team.team15.repositories.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.function.Supplier;
import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@Import({ WatchlistMockProvider.class })
@WebMvcTest(controllers = WatchlistController.class)
class WatchlistControllerTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private ListingRepository listingRepository;
    @Autowired
    private UserRepository userRepository;

    final User testUser = new User();

    @BeforeEach
    void setup() {
        this.testUser.setProfile(new Profile(this.testUser, "Test User", "", "", "", new byte[] { 65, 65 }, ""));

        when(this.userRepository.findByEmail(anyString())).thenReturn(Optional.of(testUser));
    }

    @AfterEach
    void teardown() {
        reset(this.listingRepository);
        reset(this.userRepository);
    }

    private Listing mkTestListing(int n) {
        final var lst = new Listing(this.testUser, "test" + n, "Title " + n, "Description " + n, n);
        lst.setSpecifics(List.of());
        lst.setPaymentMethods(Set.of());
        return lst;
    }

    private Page<Listing> testPage(Pageable p) {
        final var start = p.getPageNumber() * p.getPageSize();
        return new PageImpl<>(IntStream.range(start, start + p.getPageSize()).mapToObj(this::mkTestListing).toList(), p,
                p.getPageSize());
    }

    private MockHttpServletRequestBuilder withJWT(MockHttpServletRequestBuilder builder) {
        return builder.with(SecurityMockMvcRequestPostProcessors.jwt());
    }

    @Test
    void watchlist() throws Exception {
        // Unlimited watchlist of test data
        when(this.listingRepository.findByWatchedByAndIsSoldFalse(any(User.class), any(Pageable.class)))
                .then(invocation -> testPage(invocation.getArgument(1)));

        this.mvc.perform(get("/watchlist")).andExpect(status().isUnauthorized());

        this.mvc.perform(withJWT(get("/watchlist")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.content").isNotEmpty())
                .andExpect(jsonPath("$.content.length()").value(5))
                .andExpect(jsonPath("$.numberOfElements").value(5))
                .andExpect(jsonPath("$.first").value(true))
                .andExpect(jsonPath("$.content[3].publicId").value("test3"));

        this.mvc.perform(withJWT(get("/watchlist?page=20&pageLen=3")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.content").isNotEmpty())
                .andExpect(jsonPath("$.content.length()").value(3))
                .andExpect(jsonPath("$.numberOfElements").value(3))
                .andExpect(jsonPath("$.first").value(false))
                .andExpect(jsonPath("$.content[0].publicId").value("test60"));

        verify(this.listingRepository, times(2))
                .findByWatchedByAndIsSoldFalse(any(User.class), any(Pageable.class));
        verifyNoMoreInteractions(this.listingRepository);
    }

    @Test
    void watch() throws Exception {

        when(this.listingRepository.findByPublicId(anyString())).thenAnswer(invocation -> {
            final String pubId = invocation.getArgument(0);
            if (pubId.equals("error"))
                return Optional.empty();
            if (pubId.equals("mine"))
                return Optional.of(new Listing(new User(), pubId, "Test Title", "Description", 0));
            return Optional.of(new Listing(this.testUser, pubId, "Test Title", "Description", 0));
        });

        this.mvc.perform(post("/watchlist/test")).andExpect(status().isForbidden());
        this.mvc.perform(withJWT(post("/watchlist/test")))
                .andExpect(status().isOk());
        this.mvc.perform(withJWT(post("/watchlist/error")))
                .andExpect(status().isNotFound());
        this.mvc.perform(withJWT(post("/watchlist/mine")))
                .andExpect(status().isForbidden());

        verify(this.userRepository, times(1)).save(any(User.class));
        verify(this.userRepository, times(3)).findByEmail(anyString());
        verifyNoMoreInteractions(this.userRepository);
    }

    @Test
    void unwatch() throws Exception {

        when(this.listingRepository.findByPublicId(anyString()))
                .thenAnswer(invocation -> invocation.getArgument(0).equals("error")
                        ? Optional.empty()
                        : Optional.of(new Listing(this.testUser, "", "", "", 0)));

        this.mvc.perform(delete("/watchlist/test")).andExpect(status().isForbidden());
        this.mvc.perform(withJWT(delete("/watchlist/error")))
                .andExpect(status().isNotFound());
        this.mvc.perform(withJWT(delete("/watchlist/test")))
                .andExpect(status().isOk());

        verify(this.userRepository, times(1)).save(any(User.class));
        verify(this.userRepository, times(2)).findByEmail(anyString());
        verifyNoMoreInteractions(this.userRepository);
    }

    @Test
    void toggle() throws Exception {
        final var testUser = new User();
        final var testListing = new Listing(null, "test", "", "", 0);
        testUser.getWatchlist().add(testListing);

        final var userCaptor = ArgumentCaptor.forClass(User.class);
        when(this.userRepository.findByEmail(anyString())).thenReturn(Optional.of(testUser));
        when(this.listingRepository.findByPublicId("test")).thenReturn(Optional.of(testListing));

        this.mvc.perform(put("/watchlist/test")).andExpect(status().isForbidden());
        this.mvc.perform(withJWT(put("/watchlist/error"))).andExpect(status().isNotFound());

        final Supplier<Boolean> toggle = () -> {
            try {
                this.mvc.perform(withJWT(put("/watchlist/test"))).andExpect(status().isOk());
            } catch (Exception e) {
                return null;
            }
            verify(this.userRepository, times(1)).save(userCaptor.capture());
            clearInvocations(this.userRepository);
            return userCaptor.getValue().getWatchlist().contains(testListing);
        };

        assertNotEquals(Boolean.TRUE, toggle.get());
        assertNotEquals(Boolean.FALSE, toggle.get());
        assertNotEquals(Boolean.TRUE, toggle.get());
        assertNotEquals(Boolean.FALSE, toggle.get());
    }

    @Test
    void isWatched() throws Exception {
        final var testUser = new User();
        final var testListing = new Listing(null, "test", "", "", 0);
        testUser.getWatchlist().add(testListing);

        when(this.userRepository.findByEmail(anyString())).thenReturn(Optional.of(testUser));

        this.mvc.perform(get("/watchlist/test")).andExpect(status().isUnauthorized());
        this.mvc.perform(withJWT(get("/watchlist/test"))).andExpect(status().isOk());
        this.mvc.perform(withJWT(get("/watchlist/nope"))).andExpect(status().isNotFound());
    }
}

@Configuration
class WatchlistMockProvider {
    @Bean
    public ListingRepository listingRepository() {
        return mock(ListingRepository.class);
    }

    @Bean
    public UserRepository userRepository() {
        return mock(UserRepository.class);
    }
}
