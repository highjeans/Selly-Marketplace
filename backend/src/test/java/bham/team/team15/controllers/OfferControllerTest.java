package bham.team.team15.controllers;

import bham.team.team15.repositories.ListingRepository;
import bham.team.team15.repositories.UserRepository;
import bham.team.team15.services.OfferService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

@SpringBootTest
@ExtendWith(MockitoExtension.class)
public class OfferControllerTest {
    @Mock
    private OfferService offerService;
    private UserRepository userRepository;
    private ListingRepository listingRepository;
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        this.mockMvc = MockMvcBuilders.standaloneSetup(
                new OfferRouteController(
                        userRepository,
                        offerService,
                        listingRepository))
                .build();
    }

}
