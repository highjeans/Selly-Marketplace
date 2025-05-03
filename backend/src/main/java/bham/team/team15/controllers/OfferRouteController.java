package bham.team.team15.controllers;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.Notification;
import bham.team.team15.entities.Offer;
import bham.team.team15.entities.User;
import bham.team.team15.entities.Offer.OfferState;
import bham.team.team15.repositories.ListingRepository;
import bham.team.team15.repositories.OfferRepository;
import bham.team.team15.repositories.ReviewRepository;
import bham.team.team15.services.NotificationService;
import bham.team.team15.services.OfferService;
import bham.team.team15.services.UserService;
import bham.team.team15.transfer.dtos.OfferCardDTO;
import bham.team.team15.transfer.dtos.OfferDTO;
import bham.team.team15.transfer.vms.OfferVM;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.text.NumberFormat;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.List;
import java.util.Locale;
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
    private final NotificationService nService;

    public class OfferPage {
        public List<OfferCardDTO> offers;
        public int elemCount;
        // set to a value less than 0 to indicate errors
        public int pageCount;
        public String error;

        public OfferPage(List<OfferCardDTO> offers, int pageCount, int elemCount, String error) {
            this.offers = offers;
            this.pageCount = pageCount;
            this.elemCount = elemCount;
            this.error = error;
        }
    }

    private static final NumberFormat formatter = NumberFormat.getCurrencyInstance(Locale.UK);

    private static Double round(Double to) {
        return Math.round(to * 100.0) / 100.0;
    }

    public OfferRouteController(UserService userService, OfferService offerService, OfferRepository offerRepository,
            ListingRepository listingRepository, ReviewRepository reviewRepository, NotificationService nService) {
        this.userService = userService;
        this.offerService = offerService;
        this.offerRepository = offerRepository;
        this.listingRepository = listingRepository;
        this.reviewRepository = reviewRepository;
        this.nService = nService;
    }

    private ResponseEntity<OfferPage> _made(Authentication authentication, Offer.OfferState state,
            String page) {
        Optional<User> useropt = this.userService.getUser(authentication);
        if (useropt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        User user = useropt.get();

        // attempt to convert page input to int, if that fails return error
        int page_int = 0;
        try {
            page_int = Integer.parseInt(page);
        } catch (NumberFormatException e) {
            // if the page number can't be parsed as an integer it can't be a good request
            return ResponseEntity.badRequest().body(
                    new OfferPage(null, -1, -1, "Invalid page number"));
        }

        // default page size of 5 pages
        Pageable pr = PageRequest.of(page_int, 5);
        Page<Offer> offers = offerRepository.getAllByUserAndStateOrderByMadeAtDesc(user, state, pr);
        return ResponseEntity.ok(new OfferPage(
                offers.getContent().stream()
                        .map(offer -> new OfferCardDTO(offer)).collect(Collectors.toList()),
                offers.getTotalPages(),
                (int) offers.getTotalElements(),
                ""));
    }

    @GetMapping("/made/accepted/{page}")
    public ResponseEntity<OfferPage> acceptedMadeOffers(Authentication authentication,
            @PathVariable("page") String page) {
        return _made(authentication, Offer.OfferState.ACCEPTED, page);
    }

    @GetMapping("/made/pending/{page}")
    public ResponseEntity<OfferPage> pendingMadeOffers(Authentication authentication,
            @PathVariable("page") String page) {
        return _made(authentication, Offer.OfferState.PENDING, page);
    }

    @GetMapping("/made/declined/{page}")
    public ResponseEntity<OfferPage> declinedMadeOffers(Authentication authentication,
            @PathVariable("page") String page) {
        return _made(authentication, Offer.OfferState.DECLINED, page);
    }

    private ResponseEntity<OfferPage> _received(Authentication authentication, Offer.OfferState state,
            String page) {
        Optional<User> useropt = this.userService.getUser(authentication);
        if (useropt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        User user = useropt.get();

        // attempt to convert page input to int, if that fails return error
        int page_int = 0;
        try {
            page_int = Integer.parseInt(page);
        } catch (NumberFormatException e) {
            // if the page number can't be parsed as an integer it can't be a good request
            return ResponseEntity.badRequest().body(
                    new OfferPage(null, -1, -1, "Invalid page number"));
        }

        // default page size of 5 pages
        Pageable pr = PageRequest.of(page_int, 5);
        Page<Offer> offers = offerRepository.getAllByListing_UserAndStateOrderByMadeAtDesc(user, state, pr);
        return ResponseEntity.ok(new OfferPage(
                offers.getContent().stream()
                        .map(offer -> new OfferCardDTO(offer)).collect(Collectors.toList()),
                offers.getTotalPages(),
                (int) offers.getTotalElements(),
                ""));
    }

    @GetMapping("/received/accepted/{page}")
    public ResponseEntity<OfferPage> acceptedReceivedOffers(Authentication authentication,
            @PathVariable("page") String page) {
        return _received(authentication, OfferState.ACCEPTED, page);
    }

    @GetMapping("/received/pending/{page}")
    public ResponseEntity<OfferPage> pendingReceivedOffers(Authentication authentication,
            @PathVariable("page") String page) {
        return _received(authentication, OfferState.PENDING, page);
    }

    @GetMapping("/received/declined/{page}")
    public ResponseEntity<OfferPage> declinedReceivedOffers(Authentication authentication,
            @PathVariable("page") String page) {
        return _received(authentication, OfferState.DECLINED, page);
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
            return ResponseEntity.ok(new OfferCardDTO(offer));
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
        // ensure that the price is >= 0.01, this is already done as an entity
        // constraint
        // But it's also done here in-order to avoid stack traces
        if (offerVM.getPrice() < 0.01) {
            return ResponseEntity.badRequest().body("Offer price too low");
        }
        // Round to 2 d.p.
        offerVM.setPrice(round(offerVM.getPrice()));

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

        // check that user hasn't already got an active offer for the same price and
        // payment method
        long sameOffers = this.offerRepository.countOfferByUserAndListingAndPriceAndStateAndPaymentMethod(user, listing,
                offerVM.getPrice(), Offer.OfferState.PENDING, offerVM.getPaymentMethod());
        if (sameOffers > 0) {
            return ResponseEntity.badRequest().body("You already have an active offer of the same price!");
        }

        // check that user has not created more than 10 offers in the last 24 hours on
        // the same listing
        Instant yesterday_instant = Instant.now().minus(1, ChronoUnit.DAYS);
        Date yesterday = Date.from(yesterday_instant);
        long offersMadeIn24H = this.offerRepository.countOfferByUserAndListingAndMadeAtAfter(user, listing, yesterday);
        if (offersMadeIn24H >= 10) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body("You can only make a maximum of 10 offers on this listing per day!");
        }

        // check that the user isn't making an offer to themselves
        if (listing.getUser() == user) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Can't make an offer on your own listing!");
        }

        Offer _offer = offerService.createOffer(user, offerVM, listing);
        if (_offer != null) {
            nService.notifyUser(listing.getUser(), "New offer for \"" + listing.getTitle() + "\"",
                    user.getFullName() + " made an offer of " + formatter.format(_offer.getPrice()) + " to you!",
                    new Notification.Button("See offer", "/offer/" + _offer.getOfferId()));
            return ResponseEntity.status(HttpStatus.ACCEPTED).build();
        }

        return ResponseEntity.internalServerError().build();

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
        final var outcome = offerService.acceptOffer(userid, offer);

        if (outcome.getFirst().getStatusCode().is2xxSuccessful()) {
            var listing = offer.getListing();
            listing.setSold(true);
            listingRepository.save(listing);
            // Send a notification to the users with pending offers that the listing has
            // ended
            nService.notifyUsers(outcome.getSecond(), "Listing \"" + listing.getTitle() + "\" ended", "");
            // send a notification informing user that it has been accepted
            nService.notifyUser(
                    offer.getUser(), listingUser.getFullName() + " accepted your offer!", listingUser.getFullName()
                            + " accepted your offer on \"" + offer.getListing().getTitle() + "\" for "
                            + formatter.format(offer.getPrice()),
                    new Notification.Button("Message user", "/messages/" + listingUser.getId().toString()));

        }

        return outcome.getFirst();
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
        final ResponseEntity<String> outcome = offerService.declineOffer(userid, offer);
        if (outcome.getStatusCode().is2xxSuccessful()) {
            nService.notifyUser(
                    offer.getUser(), listingUser.getFullName() + " declined your offer", listingUser.getFullName()
                            + " declined your offer on \"" + offer.getListing().getTitle() + "\" for "
                            + formatter.format(offer.getPrice()) + ". Offer a higher amount to catch their attention!",
                    new Notification.Button("See listing", "/listings/" + offer.getListing().getPublicId()));
        }

        return outcome;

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
