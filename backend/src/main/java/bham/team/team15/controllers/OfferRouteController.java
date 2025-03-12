package bham.team.team15.controllers;

import bham.team.team15.controllers.helpers.offer.OfferVM;
import bham.team.team15.entities.Offer;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.ListingRepository;
import bham.team.team15.repositories.OfferRepository;
import bham.team.team15.repositories.UserRepository;
import bham.team.team15.services.OfferService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.NoSuchElementException;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/offer")
public class OfferRouteController {
    private static final Logger logger = LoggerFactory.getLogger(OfferRouteController.class);
    private final UserRepository userRepository;
    private final OfferService offerService;
    private final ListingRepository listingRepository;

    public OfferRouteController(UserRepository userRepository, OfferService offerService, ListingRepository listingRepository) {
        this.userRepository = userRepository;
        this.offerService = offerService;
        this.listingRepository = listingRepository;
    }

    private Optional<User> getUser(Authentication authentication) {
        return userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject());
    }

    @PostMapping("/create")
    public ResponseEntity<Offer> createOffer(Authentication authentication, @Valid @RequestBody OfferVM offerVM) {
        Optional<User> useropt = getUser(authentication);
        if (useropt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        User user = useropt.get();

        Offer offer;
        try {
            offer = offerService.createOffer(user, offerVM, listingRepository);

        } catch (NoSuchElementException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        return ResponseEntity.ok(offer);

    }

    @GetMapping("/{offerid}")
    public ResponseEntity<Offer> getOffer(Authentication authentication, @PathVariable("offerid") String offerid_string) {
        UUID offerid;
        try {
            offerid = UUID.fromString(offerid_string);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }

        // required to check access rights
        Optional<User> user = getUser(authentication);

        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        UUID userid = user.get().getId();

        Optional<Offer> offerOptional = this.offerService.getOffer(offerid);
        if (offerOptional.isEmpty()){
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        Offer offer = offerOptional.get();
        if (userid == offer.getUser().getId() || userid == offer.getListing().getUser().getId()){
            // TODO: create offer DTO
            return ResponseEntity.ok(offer);
        } else {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

    }

    @PostMapping("/accept/{offerid}")
    public ResponseEntity<String> acceptOffer(Authentication authentication, @PathVariable("offerid") String offerid_string) {
        UUID offerid;
        try {
            offerid = UUID.fromString(offerid_string);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }

        // required to check access rights
        Optional<User> user = getUser(authentication);

        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        UUID userid = user.get().getId();

        Optional<Offer> offerOptional = this.offerService.getOffer(offerid);

        if (offerOptional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        Offer offer = offerOptional.get();

        // now we need to get who made the offer and check it against the person attempting to access it
        User listingUser = offer.getListing().getUser();
        if (userid != listingUser.getId()) {
            // the person attempting to accept is different from the person who created the listing therefore reject
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        // finally accept
        return offerService.acceptOffer(offer);

    }

    @PostMapping("/decline/{offerid}")
    public ResponseEntity<String> declineOffer(Authentication authentication, @PathVariable("offerid") String offerid_string) {
        UUID offerid;
        try {
            offerid = UUID.fromString(offerid_string);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }

        // required to check access rights
        Optional<User> user = getUser(authentication);

        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        UUID userid = user.get().getId();

        Optional<Offer> offerOptional = this.offerService.getOffer(offerid);

        if (offerOptional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        Offer offer = offerOptional.get();

        // now we need to get who made the offer and check it against the person attempting to access it
        User listingUser = offer.getListing().getUser();
        if (userid != listingUser.getId()) {
            // the person attempting to decline is different from the person who created the listing therefore reject
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        // finally decline
        return offerService.declineOffer(offer);

    }

    @DeleteMapping("{offerid}")
    public ResponseEntity<String> deleteOffer(Authentication authentication, @PathVariable("offerid") String offerid_string) {
        UUID offerid;
        try {
            offerid = UUID.fromString(offerid_string);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }

        // required to check access rights
        Optional<User> user = getUser(authentication);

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
