package bham.team.team15.controllers;

import bham.team.team15.controllers.helpers.listing.ListingVM;
import bham.team.team15.entities.Listing;
import bham.team.team15.entities.ListingSpecific;
import bham.team.team15.entities.Tag;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.UserRepository;
import bham.team.team15.services.ListingService;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.Valid;
import jakarta.validation.constraints.PositiveOrZero;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.NonNull;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/listings")
public class ListingsRouteController {

    private static final Logger LOG = LoggerFactory.getLogger(ListingsRouteController.class);

    private final UserRepository userRepository;
    private final ListingService listingService;

    public ListingsRouteController(UserRepository userRepository, ListingService listingService) {
        this.userRepository = userRepository;
        this.listingService = listingService;
    }

    public static class PublicListingPicture {
        private int position;
        private byte[] data;

        public PublicListingPicture(int position, byte[] data) {
            this.position = position;
            this.data = data;
        }

        @JsonProperty
        public int getPosition() {
            return position;
        }

        public void setPosition(int position) {
            this.position = position;
        }

        @JsonProperty
        public byte[] getData() {
            return data;
        }

        public void setData(byte[] data) {
            this.data = data;
        }

    }

    public static class PublicListingSpecific {
        private String name;
        private String value;

        public PublicListingSpecific(String name, String value) {
            this.name = name;
            this.value = value;
        }

        public PublicListingSpecific(ListingSpecific specific) {
            this.name = specific.getName();
            this.value = specific.getValue();
        }

        @JsonProperty
        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        @JsonProperty
        public String getValue() {
            return value;
        }

        public void setValue(String value) {
            this.value = value;
        }

    }

    public static class PublicListing {
        private String publicId;
        private String title;
        private String description;
        private double askingPrice;
        private List<PublicListingSpecific> specifics;
        private List<PublicListingPicture> pictures;
        private List<String> tags;
        private List<String> paymentMethods;
        private boolean isAuthor;
        private UUID authorId;
        private String authorName;

        public PublicListing(String publicId, String title, String description, double askingPrice,
                List<PublicListingSpecific> specifics, List<String> tags, List<String> paymentMethods, boolean isAuthor,
                UUID authorId, String authorName) {
            this.publicId = publicId;
            this.title = title;
            this.description = description;
            this.askingPrice = askingPrice;
            this.specifics = specifics;
            this.tags = tags;
            this.paymentMethods = paymentMethods;
            this.isAuthor = isAuthor;
            this.authorId = authorId;
            this.authorName = authorName;
        }

        public PublicListing(Listing listing) {
            this.publicId = listing.getPublicId();
            this.title = listing.getTitle();
            this.description = listing.getDescription();
            this.askingPrice = listing.getAskingPrice();
            this.specifics = listing.getSpecifics().stream().map(PublicListingSpecific::new).toList();
            this.tags = listing.getTags().stream().map(Tag::getTagName).toList();
            this.pictures = listing.getListingPictures().stream()
                    .map(p -> new PublicListingPicture(p.getPosition(), p.getPicture())).toList();
            this.paymentMethods = listing.getPaymentMethods().stream().map(Enum::name).toList();
            this.isAuthor = false;
            this.authorId = listing.getUser().getId();
            this.authorName = listing.getUser().getFullName();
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

        public void setAskingPrice(double askingPrice) {
            this.askingPrice = askingPrice;
        }

        @JsonProperty
        public List<PublicListingSpecific> getSpecifics() {
            return specifics;
        }

        public void setSpecifics(List<PublicListingSpecific> specifics) {
            this.specifics = specifics;
        }

        @JsonProperty
        public List<PublicListingPicture> getPictures() {
            return pictures;
        }

        public void setPictures(List<PublicListingPicture> pictures) {
            this.pictures = pictures;
        }

        @JsonProperty
        public List<String> getTags() {
            return tags;
        }

        public void setTags(List<String> tags) {
            this.tags = tags;
        }

        @JsonProperty
        public List<String> getPaymentMethods() {
            return paymentMethods;
        }

        public void setPaymentMethods(List<String> paymentMethods) {
            this.paymentMethods = paymentMethods;
        }

        @JsonProperty
        public boolean getIsAuthor() {
            return isAuthor;
        }

        public void setIsAuthor(boolean isAuthor) {
            this.isAuthor = isAuthor;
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

    @PostMapping()
    public ResponseEntity<PublicListing> createListing(Authentication authentication,
            @Valid @RequestBody ListingVM listingDetails) {
        User user = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject()).orElseThrow();
        Listing listing = this.listingService.createListing(user, listingDetails);

        PublicListing publicListing = new PublicListing(listing);
        publicListing.setIsAuthor(true);
        return ResponseEntity.status(HttpStatus.OK).body(publicListing);
    }

    @GetMapping("/{listingId}")
    public ResponseEntity<PublicListing> getListing(Authentication authentication,
            @PathVariable("listingId") String listingId) {
        Optional<User> user = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject());
        Optional<Listing> listing = this.listingService.getListing(listingId);

        return listing.map(value -> {
            final var body = new PublicListing(value);
            if (user.isEmpty()) {
                body.setAuthorId(null);
                body.setAuthorName(null);
            } else {
                body.setIsAuthor(value.getUser().getId() == user.get().getId());
            }
            return ResponseEntity.status(HttpStatus.OK).body(body);
        }).orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).build());

    }

    @PutMapping("/{listingId}")
    public ResponseEntity<PublicListing> updateListing(Authentication authentication,
            @PathVariable("listingId") String listingId, @Valid @RequestBody ListingVM listingDetails) {
        User user = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject()).orElseThrow();
        Optional<Listing> listing = this.listingService.getListing(listingId);
        if (listing.isEmpty())
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();

        Listing actualListing = listing.get();
        if (actualListing.getUser().getId() != user.getId())
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();

        this.listingService.updateListing(
                actualListing.getPublicId(),
                listingDetails);

        PublicListing publicListing = new PublicListing(actualListing);
        publicListing.setIsAuthor(true);
        return ResponseEntity.status(HttpStatus.OK).body(publicListing);
    }

    @DeleteMapping("/{listingId}")
    public ResponseEntity<Void> deleteListing(Authentication authentication,
            @PathVariable("listingId") String listingId) {
        User user = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject()).orElseThrow();
        Optional<Listing> listing = this.listingService.getListing(listingId);
        if (listing.isEmpty())
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        if (listing.get().getUser().getId() != user.getId())
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();

        listingService.deleteListing(listing.get().getPublicId());
        return ResponseEntity.status(HttpStatus.OK).build();
    }

    @GetMapping("/{searchType}/{searchFor}")
    public ResponseEntity<Page<PublicListing>> search(
            @PathVariable("searchType") @NonNull String searchTypeStr,
            @PathVariable("searchFor") @NonNull String searchFor,
            @PositiveOrZero @RequestParam(value = "pageLen", required = false, defaultValue = "5") int count,
            @PositiveOrZero @RequestParam(value = "page", required = false, defaultValue = "0") int offset) {
        final String errMsg = "Invalid search type! Must be one of: title, description, tag";
        final var searchType = ListingService.searchTypeConverter.convert(searchTypeStr);
        if (searchType == null)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, errMsg);

        final var page = this.listingService
                .search(searchFor, searchType, PageRequest.of(offset, count))
                .map(PublicListing::new);

        return ResponseEntity.status(HttpStatus.OK).body(page);
    }

}
