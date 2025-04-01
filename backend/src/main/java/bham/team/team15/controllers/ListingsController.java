package bham.team.team15.controllers;

import java.util.List;
import java.util.Optional;

import bham.team.team15.transfer.dtos.listing.ListingDTO;
import bham.team.team15.transfer.dtos.listing.ListingDetailsDTO;
import bham.team.team15.utils.JwtUtils;
import jakarta.validation.constraints.PositiveOrZero;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.UserRepository;
import bham.team.team15.services.ListingService;
import jakarta.validation.Valid;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/listings")
public class ListingsController {

    private final UserRepository userRepository;
    private final ListingService listingService;

    public ListingsController(UserRepository userRepository, ListingService listingService) {
        this.userRepository = userRepository;
        this.listingService = listingService;
    }

    @PostMapping()
    public ResponseEntity<ListingDetailsDTO> createListing(
        Authentication authentication,
        @Valid @RequestBody ListingDTO listingDetails
    ) {
        User user = JwtUtils.getUser(userRepository, authentication).orElseThrow();
        Listing listing = this.listingService.createListing(user, listingDetails);
        return ResponseEntity.status(HttpStatus.OK).body(new ListingDetailsDTO(listing, listing.getUser()));
    }

    @GetMapping("/{listingId}")
    public ResponseEntity<ListingDetailsDTO> getListing(
        Authentication authentication,
        @PathVariable("listingId") String listingId
    ) {
        Optional<User> user = JwtUtils.getUser(userRepository, authentication);

        Listing listing = this.listingService.getListing(listingId).orElse(null);
        if (listing == null) return ResponseEntity.status(HttpStatus.NOT_FOUND).build();

        ListingDetailsDTO body = new ListingDetailsDTO(listing, listing.getUser());
        if (user.isEmpty()) {
            body.setAuthorId(null);
            body.setAuthorName(null);
            body.setAuthorAvatar(null);
        }

        return ResponseEntity.status(HttpStatus.OK).body(body);
    }

    @PutMapping("/{listingId}")
    public ResponseEntity<ListingDetailsDTO> updateListing(
        Authentication authentication,
        @PathVariable("listingId") String listingId,
        @Valid @RequestBody ListingDTO listingDetails
    ) {
        User user = JwtUtils.getUser(userRepository, authentication).orElseThrow();
        Optional<Listing> listingOrNone = this.listingService.getListing(listingId);
        if (listingOrNone.isEmpty()) return ResponseEntity.status(HttpStatus.NOT_FOUND).build();

        Listing listing = listingOrNone.get();
        if (listing.getUser().getId() != user.getId()) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();

        this.listingService.updateListing(listing.getPublicId(), listingDetails);

        ListingDetailsDTO body = new ListingDetailsDTO(listing, listing.getUser());
        return ResponseEntity.status(HttpStatus.OK).body(body);
    }

    @DeleteMapping("/{listingId}")
    public ResponseEntity<Void> deleteListing(
        Authentication authentication,
        @PathVariable("listingId") String listingId
    ) {
        User user = JwtUtils.getUser(userRepository, authentication).orElseThrow();
        Optional<Listing> listingOrNone = this.listingService.getListing(listingId);
        if (listingOrNone.isEmpty()) return ResponseEntity.status(HttpStatus.NOT_FOUND).build();

        Listing listing = listingOrNone.get();
        if (listing.getUser().getId() != user.getId()) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();

        this.listingService.deleteListing(listingId);
        return ResponseEntity.status(HttpStatus.OK).build();
    }

    @GetMapping("/watchlist")
    public ResponseEntity<Page<ListingDetailsDTO>> watchlist(
        Authentication authentication,
        @PositiveOrZero @RequestParam(value = "pageLen", required = false, defaultValue = "5") int count,
        @PositiveOrZero @RequestParam(value = "page", required = false, defaultValue = "0") int offset) {
        final User user = JwtUtils.getUser(userRepository, authentication)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        final var watched = this.listingService.watchedBy(user, PageRequest.of(offset,count));
        final var out = watched.map(listing -> new ListingDetailsDTO(listing, listing.getUser()));
        return ResponseEntity.status(HttpStatus.OK).body(out);
    }
}
