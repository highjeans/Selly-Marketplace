package bham.team.team15.controllers;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.Profile;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.ListingRepository;
import bham.team.team15.repositories.UserRepository;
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
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.function.Function;
import java.util.function.IntFunction;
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
        this.testUser.setProfile(new Profile(this.testUser, "Test User","","","", new byte[]{65,65} ,""));
    }

    @Test
    @WithMockUser
    void watchlist() throws Exception {
        when(this.userRepository.findByEmail(anyString())).thenReturn(Optional.of(testUser));
        final var testPage = getTestPageFunction();

        // Unlimited watchlist of test data
        when(this.listingRepository.findByWatchedBy(any(User.class), any(Pageable.class)))
            .then(invocation -> testPage.apply(invocation.getArgument(1)));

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

    }

    @Test
    void watchlistUnauthorized() throws Exception {
        this.mvc.perform(get("/watchlist")).andExpect(status().isUnauthorized());
    }

    private Function<Pageable, Page<Listing>> getTestPageFunction() {
        final IntFunction<Listing> mkTestListing = n -> {
            final var lst = new Listing(this.testUser, "test" + n, "Title " + n, "Description " + n, n);
            lst.setSpecifics(List.of());
            lst.setPaymentMethods(Set.of());
            return lst;
        };
        return p -> {
            final var start = p.getPageNumber() * p.getPageSize();
            return new PageImpl<>(IntStream.range(start, start + p.getPageSize()).mapToObj(mkTestListing).toList(), p, p.getPageSize());
        };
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
