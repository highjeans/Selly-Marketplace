package bham.team.team15.controllers;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.Offer;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.ListingRepository;
import bham.team.team15.repositories.OfferRepository;
import bham.team.team15.repositories.ReviewRepository;
import bham.team.team15.services.NotificationService;
import bham.team.team15.services.OfferService;
import bham.team.team15.services.UserService;
import bham.team.team15.transfer.vms.OfferVM;
import bham.team.team15.utils.PaymentMethod;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.sql.Date;
import java.util.Optional;
import java.util.UUID;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
public class OfferControllerTest {
    @Mock
    private OfferRepository offerRepository;
    private OfferService offerService;
    @Mock
    private UserService userService;
    @Mock
    private ListingRepository listingRepository;
    @Mock
    private ReviewRepository reviewRepository;
    @Mock
    private NotificationService nService;
    private MockMvc mockMvc;
    private User user;
    private User otherUser;
    private Listing listing;
    private long offerCount;

    private OfferVM offerVM;
    private ObjectMapper mapper;

    @BeforeEach
    void setUp() {
        this.offerCount = 0;
        this.offerService = new OfferService(this.offerRepository);
        this.mockMvc = MockMvcBuilders
                .standaloneSetup(
                        new OfferRouteController(userService, offerService, offerRepository, listingRepository,
                                reviewRepository, nService))
                .build();

        this.user = new User();
        user.setId(UUID.randomUUID());
        this.otherUser = new User();

        this.offerVM = new OfferVM();
        this.offerVM.setPrice(10.0);
        this.offerVM.setMessage("Hello world");
        this.offerVM.setListingPubID("123456");
        this.offerVM.setPaymentMethod(PaymentMethod.PAYPAL);
        this.listing = new Listing(otherUser, offerVM.getListingPubID(), "Hello Listing", "Description of listing",
                12.0);

        this.mapper = new ObjectMapper();
        when(this.listingRepository.findByPublicId(this.offerVM.getListingPubID()))
                .thenReturn(Optional.of(this.listing));

        when(this.userService.getUser(null)).thenReturn(Optional.of(this.user));
        // increment this.offerCount

        /*
         * when(this.offerRepository.countOfferByUserAndMadeAtAfter(null, null))
         * .thenAnswer(invocation -> {
         * return this.offerCount;
         * });
         */

    }

    // Attempt to do 10 offers in a single day
    @Test
    void Attempt10Offers() throws Exception {
        when(this.offerRepository.save(any(Offer.class))).thenAnswer(invocation -> {
            offerCount++;
            return null;
        });

        // doReturn(11L).when(this.offerRepository).countOfferByUserAndMadeAtAfter(any(User.class),
        // any(Date.class));
        String json = this.mapper.writeValueAsString(this.offerVM);
        System.out.println(json);
        for (int i = 0; i < 10; i++) {
            this.mockMvc.perform(post("/offer/create").contentType(MediaType.APPLICATION_JSON)
                    .content(json)).andExpect(status().isAccepted());
        }

        // TODO: fix this final test
        /*
         * this.mockMvc.perform(post("/offer/create").contentType(MediaType.
         * APPLICATION_JSON)
         * .content(json)).andExpect(status().isBadRequest());
         */
    }

    @Test
    void OfferOnYourself() throws Exception {
        // setting listings owner to self
        this.listing.setUser(user);
        String json = this.mapper.writeValueAsString(this.offerVM);
        this.mockMvc.perform(post("/offer/create").contentType(MediaType.APPLICATION_JSON)
                .content(json)).andExpect(status().isBadRequest());

    }

}
