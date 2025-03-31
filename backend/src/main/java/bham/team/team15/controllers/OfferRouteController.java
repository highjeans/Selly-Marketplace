package bham.team.team15.controllers;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.Offer;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.ListingRepository;
import bham.team.team15.repositories.OfferRepository;
import bham.team.team15.repositories.ReviewRepository;
import bham.team.team15.services.OfferService;
import bham.team.team15.services.UserService;
import bham.team.team15.transfer.dtos.OfferCardDTO;
import bham.team.team15.transfer.dtos.OfferDTO;
import bham.team.team15.transfer.vms.OfferVM;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@RestController
@RequestMapping("/offer")
public class OfferRouteController {
    private static final Logger logger = LoggerFactory.getLogger(OfferRouteController.class);
    private final UserService userService;
    private final OfferService offerService;
    private final OfferRepository offerRepository;
    private final ListingRepository listingRepository;
    private final ReviewRepository reviewRepository;

    public OfferRouteController(UserService userService, OfferService offerService, OfferRepository offerRepository,
                                ListingRepository listingRepository, ReviewRepository reviewRepository) {
        this.userService = userService;
        this.offerService = offerService;
        this.offerRepository = offerRepository;
        this.listingRepository = listingRepository;
        this.reviewRepository = reviewRepository;
    }

    @GetMapping("/made")
    public ResponseEntity<List<OfferCardDTO>> madeOffers(Authentication authentication) {
        Optional<User> useropt = this.userService.getUser(authentication);
        if (useropt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        User user = useropt.get();

        // get all offers made by a user
        List<Offer> offers = this.offerService.getAllOffersBy(user);
        return ResponseEntity.ok(
            offers.stream().map(offer -> new OfferCardDTO(offer, reviewRepository)).collect(Collectors.toList()));
    }

    @GetMapping("/received")
    public ResponseEntity<List<OfferCardDTO>> receivedOffers(Authentication authentication) {
        Optional<User> useropt = this.userService.getUser(authentication);
        if (useropt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        User user = useropt.get();

        // get all offers received by user
        List<Offer> offers = this.offerService.getOffersReceivedBy(user);
        return ResponseEntity.ok(
            offers.stream().map(offer -> new OfferCardDTO(offer, reviewRepository)).collect(Collectors.toList()));
    }

    @GetMapping("/card/{offerid}")
    public ResponseEntity<OfferCardDTO> getOfferCard(Authentication authentication,
                                                     @PathVariable("offerid") String offerid_string) {
        UUID offerid;
        try {
            offerid = UUID.fromString(offerid_string);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }

        // required to check access rights
        Optional<User> user = this.userService.getUser(authentication);

        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        UUID userid = user.get().getId();

        Optional<Offer> offerOptional = this.offerService.getOffer(offerid);
        if (offerOptional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        Offer offer = offerOptional.get();
        if (userid == offer.getUser().getId() || userid == offer.getListing().getUser().getId()) {
            // TODO: create offer DTO
            return ResponseEntity.ok(new OfferCardDTO(offer, reviewRepository));
        } else {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

    }

    @GetMapping("/for/{listingpubid}")
    public ResponseEntity<List<OfferDTO>> offersForListing(Authentication authentication,
                                                           @PathVariable("listingpubid") String listingPubID) {
        Optional<User> useropt = this.userService.getUser(authentication);
        if (useropt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        User user = useropt.get();

        Optional<Listing> listingOptional = this.listingRepository.findByPublicId(listingPubID);
        if (listingOptional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
        Listing listing = listingOptional.get();

        // check the user can actually access this offer, they should either be the
        // listing owner OR the offer maker
        Stream<Offer> offerStream = this.offerService.getOffersFor(listingPubID).stream();

        // if they are not the listing owner, get rid of all offers not made by user
        if (!user.equals(listing.getUser())) {
            offerStream = offerStream.filter(offer -> offer.getUser().equals(user));
        }

        return ResponseEntity.ok(offerStream.map(OfferDTO::new).collect(Collectors.toList()));

    }

    @PostMapping("/create")
    public ResponseEntity<String> createOffer(Authentication authentication, @Valid @RequestBody OfferVM offerVM) {
        Optional<User> useropt = this.userService.getUser(authentication);
        if (useropt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        User user = useropt.get();


        Listing listing;
        {
            // ensure offer exists
            Optional<Listing> listingOptional = listingRepository.findByPublicId(offerVM.getListingPubID());
            if (listingOptional.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Failed to find listing");
            }
            listing = listingOptional.get();
        }

        // check that user has not created more than 10 offers in the last 24 hours
        Instant yesterday_instant = Instant.now().minus(1, ChronoUnit.DAYS);
        Date yesterday = Date.from(yesterday_instant);
        long offersMadeIn24H = this.offerRepository.countOfferByUserAndMadeAtAfter(user, yesterday);
        if (offersMadeIn24H >= 10) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body("You can only make a maximum of 10 offers per day!");
        }

        // check that the user isn't making an offer to themselves
        if (listing.getUser() == user) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Can't make an offer on your own listing!");
        }

        offerService.createOffer(user, offerVM, listing);
        return ResponseEntity.status(HttpStatus.ACCEPTED).build();

    }

    @GetMapping("/{offerid}")
    public ResponseEntity<OfferDTO> getOffer(Authentication authentication,
                                             @PathVariable("offerid") String offerid_string) {
        UUID offerid;
        try {
            offerid = UUID.fromString(offerid_string);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }

        // required to check access rights
        Optional<User> user = this.userService.getUser(authentication);

        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        UUID userid = user.get().getId();

        Optional<Offer> offerOptional = this.offerService.getOffer(offerid);
        if (offerOptional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        Offer offer = offerOptional.get();
        if (userid == offer.getUser().getId() || userid == offer.getListing().getUser().getId()) {
            // TODO: create offer DTO
            return ResponseEntity.ok(new OfferDTO(offer));
        } else {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

    }

    @PostMapping("/accept/{offerid}")
    public ResponseEntity<String> acceptOffer(Authentication authentication,
                                              @PathVariable("offerid") String offerid_string) {
        UUID offerid;
        try {
            offerid = UUID.fromString(offerid_string);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }

        // required to check access rights
        Optional<User> user = this.userService.getUser(authentication);

        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        UUID userid = user.get().getId();

        Optional<Offer> offerOptional = this.offerService.getOffer(offerid);

        if (offerOptional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        Offer offer = offerOptional.get();

        // now we need to get who made the offer and check it against the person
        // attempting to access it
        User listingUser = offer.getListing().getUser();
        if (userid != listingUser.getId()) {
            // the person attempting to accept is different from the person who created the
            // listing therefore reject
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        // finally accept
        return offerService.acceptOffer(userid, offer);
    }

    @PostMapping("/decline/{offerid}")
    public ResponseEntity<String> declineOffer(Authentication authentication,
                                               @PathVariable("offerid") String offerid_string) {
        UUID offerid;
        try {
            offerid = UUID.fromString(offerid_string);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }

        // required to check access rights
        Optional<User> user = this.userService.getUser(authentication);

        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        UUID userid = user.get().getId();

        Optional<Offer> offerOptional = this.offerService.getOffer(offerid);

        if (offerOptional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        Offer offer = offerOptional.get();

        // now we need to get who made the offer and check it against the person
        // attempting to access it
        User listingUser = offer.getListing().getUser();
        if (userid != listingUser.getId()) {
            // the person attempting to decline is different from the person who created the
            // listing therefore reject
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        // finally decline
        return offerService.declineOffer(userid, offer);

    }

    @DeleteMapping("/{offerid}")
    public ResponseEntity<String> deleteOffer(Authentication authentication,
                                              @PathVariable("offerid") String offerid_string) {
        UUID offerid;
        try {
            offerid = UUID.fromString(offerid_string);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }

        // required to check access rights
        Optional<User> user = this.userService.getUser(authentication);

        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        UUID userid = user.get().getId();

        Optional<Offer> offerOptional = this.offerService.getOffer(offerid);

        if (offerOptional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        Offer offer = offerOptional.get();

        // ensure that the offer maker and the deleter are the same person
        if (offer.getUser().getId() != userid) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        return this.offerService.deleteOffer(offer);
    }

}
