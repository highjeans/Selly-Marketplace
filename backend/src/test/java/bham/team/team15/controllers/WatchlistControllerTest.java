package bham.team.team15.controllers;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.Profile;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.ListingRepository;
import bham.team.team15.repositories.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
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

import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.IntStream;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@Import({WatchlistMockProvider.class})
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
        this.testUser.setProfile(new Profile(this.testUser, "Test User", "", "", "", new byte[]{65, 65}, ""));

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
        return new PageImpl<>(IntStream.range(start, start + p.getPageSize()).mapToObj(this::mkTestListing).toList(), p, p.getPageSize());
    }

    @Test
    void watchlist() throws Exception {
        // Unlimited watchlist of test data
        when(this.listingRepository.findByWatchedBy(any(User.class), any(Pageable.class)))
            .then(invocation -> testPage(invocation.getArgument(1)));

        this.mvc.perform(get("/watchlist")).andExpect(status().isUnauthorized());

        this.mvc.perform(
                get("/watchlist")
                    .with(SecurityMockMvcRequestPostProcessors.jwt()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content").isArray())
            .andExpect(jsonPath("$.content").isNotEmpty())
            .andExpect(jsonPath("$.content.length()").value(5))
            .andExpect(jsonPath("$.numberOfElements").value(5))
            .andExpect(jsonPath("$.first").value(true))
            .andExpect(jsonPath("$.content[3].publicId").value("test3"));

        this.mvc.perform(get("/watchlist?page=20&pageLen=3").with(SecurityMockMvcRequestPostProcessors.jwt()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content").isArray())
            .andExpect(jsonPath("$.content").isNotEmpty())
            .andExpect(jsonPath("$.content.length()").value(3))
            .andExpect(jsonPath("$.numberOfElements").value(3))
            .andExpect(jsonPath("$.first").value(false))
            .andExpect(jsonPath("$.content[0].publicId").value("test60"));

        verify(this.listingRepository, times(2))
            .findByWatchedBy(any(User.class), any(Pageable.class));
        verifyNoMoreInteractions(this.listingRepository);
    }

    @Test
    void watch() throws Exception {

        when(this.listingRepository.findByPublicId(anyString())).thenAnswer(invocation -> {
            final String pubId = invocation.getArgument(0);
            if (pubId.equals("error")) return Optional.empty();
            if (pubId.equals("mine"))
                return Optional.of(new Listing(new User(), pubId, "Test Title", "Description", 0));
            return Optional.of(new Listing(this.testUser, pubId, "Test Title", "Description", 0));
        });

        this.mvc.perform(post("/watchlist/test")).andExpect(status().isForbidden());
        this.mvc.perform(post("/watchlist/test").with(SecurityMockMvcRequestPostProcessors.jwt()))
            .andExpect(status().isOk());
        this.mvc.perform(post("/watchlist/error").with(SecurityMockMvcRequestPostProcessors.jwt()))
            .andExpect(status().isNotFound());
        this.mvc.perform(post("/watchlist/mine").with(SecurityMockMvcRequestPostProcessors.jwt()))
            .andExpect(status().isForbidden());

        verify(this.userRepository, times(1)).save(any(User.class));
        verify(this.userRepository,times(3)).findByEmail(anyString());
        verifyNoMoreInteractions(this.userRepository);
    }

    @Test
    void unwatch() throws Exception {

        when(this.listingRepository.findByPublicId(anyString())).thenAnswer(invocation ->
            invocation.getArgument(0).equals("error")
                ? Optional.empty()
                : Optional.of(new Listing(this.testUser,"","","",0))
        );

        this.mvc.perform(delete("/watchlist/test")).andExpect(status().isForbidden());
        this.mvc.perform(delete("/watchlist/error").with(SecurityMockMvcRequestPostProcessors.jwt()))
            .andExpect(status().isNotFound());
        this.mvc.perform(delete("/watchlist/test").with(SecurityMockMvcRequestPostProcessors.jwt()))
            .andExpect(status().isOk());

        verify(this.userRepository, times(1)).save(any(User.class));
        verify(this.userRepository,times(2)).findByEmail(anyString());
        verifyNoMoreInteractions(this.userRepository);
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
