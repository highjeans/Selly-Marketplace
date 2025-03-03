package bham.team.team15.controllers;

import bham.team.team15.controllers.helpers.listing.ListingVM;
import bham.team.team15.entities.Listing;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.UserRepository;
import bham.team.team15.services.ListingService;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;
import java.util.UUID;


@RestController
@RequestMapping("/listings")
public class ListingsRouteController {

    private static final Logger LOG = LoggerFactory.getLogger(ListingsRouteController.class);

    private final UserRepository userRepository;
    private final ListingService listingService;

    public ListingsRouteController (UserRepository userRepository, ListingService listingService) {
        this.userRepository = userRepository;
        this.listingService = listingService;
    }

    public static class PublicListing {
        private String publicId;
        private String title;
        private String description;
        private double askingPrice;
        private UUID authorId;
        private String authorName;

        public PublicListing(String publicId, String title, String description, double askingPrice, UUID authorId, String authorName) {
            this.publicId = publicId;
            this.title = title;
            this.description = description;
            this.askingPrice = askingPrice;
            this.authorId = authorId;
            this.authorName = authorName;
        }

        @JsonProperty
        public String getPublicId() {
            return publicId;
        }

        public void setPublicId(String publicId) {
            this.publicId = publicId;
        }

        @JsonProperty
        public String getTitle() {
            return title;
        }

        public void setTitle(String title) {
            this.title = title;
        }

        @JsonProperty
        public String getDescription() {
            return description;
        }

        public void setDescription(String description) {
            this.description = description;
        }

        @JsonProperty
        public double getAskingPrice() {
            return askingPrice;
        }

        public void setAskingPrice(double askingPrice)  {
            this.askingPrice = askingPrice;
        }

        @JsonProperty
        public UUID getAuthorId() {
            return authorId;
        }

        public void setAuthorId(UUID authorId) {
            this.authorId = authorId;
        }

        @JsonProperty
        public String getAuthorName() {
            return authorName;
        }

        public void setAuthorName(String authorName) {
            this.authorName = authorName;
        }

    }

    @PostMapping("/listings")
    public ResponseEntity<PublicListing> createListing(Authentication authentication, @RequestBody ListingVM listingDetails) {
        User user = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject()).orElseThrow();
        Listing listing = this.listingService.createListing(
                user,
                listingDetails
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(new PublicListing(
                listing.getPublicId(),
                listing.getTitle(),
                listing.getDescription(),
                listing.getAskingPrice(),
                listing.getUser().getId(),
                listing.getUser().getFullName()
        ));
    }

    @GetMapping("/listings/{listingId}")
    public ResponseEntity<PublicListing> getListing(Authentication authentication, @PathVariable("listingId") String listingId) {
        Optional<User> user = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject());
        Optional<Listing> listing = this.listingService.getListing(listingId);

        return listing.map(value -> ResponseEntity.status(HttpStatus.OK).body(
                new PublicListing(
                        value.getPublicId(),
                        value.getTitle(),
                        value.getDescription(),
                        value.getAskingPrice(),
                        user.isEmpty() ? null : value.getUser().getId(),
                        user.isEmpty() ? null : value.getUser().getFullName()
                )
        )).orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).build());

    }

    @PutMapping("/listings/{listingId}")
    public ResponseEntity<PublicListing> updateListing(Authentication authentication, @PathVariable("listingId") String listingId, ListingVM listingDetails) {
        User user = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject()).orElseThrow();
        Optional<Listing> listing = this.listingService.getListing(listingId);
        if (listing.isEmpty()) return ResponseEntity.status(HttpStatus.NOT_FOUND).build();

        Listing actualListing = listing.get();
        if (actualListing.getUser().getId() != user.getId()) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();

        this.listingService.updateListing(
                actualListing.getPublicId(),
                listingDetails
        );


        return ResponseEntity.status(HttpStatus.CREATED).body(new PublicListing(
                actualListing.getPublicId(),
                actualListing.getTitle(),
                actualListing.getDescription(),
                actualListing.getAskingPrice(),
                actualListing.getUser().getId(),
                actualListing.getUser().getFullName()
        ));
    }

    @DeleteMapping("/listings/{listingId}")
    public ResponseEntity<Void> deleteListing(Authentication authentication, @PathVariable("listingId") String listingId) {
        User user = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject()).orElseThrow();
        Optional<Listing> listing = this.listingService.getListing(listingId);
        if (listing.isEmpty()) return ResponseEntity.status(HttpStatus.NOT_FOUND).build();

        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }

}
