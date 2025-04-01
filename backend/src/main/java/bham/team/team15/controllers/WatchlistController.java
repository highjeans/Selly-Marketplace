package bham.team.team15.controllers;

import bham.team.team15.entities.User;
import bham.team.team15.repositories.ListingRepository;
import bham.team.team15.repositories.UserRepository;
import bham.team.team15.transfer.dtos.listing.ListingDetailsDTO;
import bham.team.team15.utils.JwtUtils;
import jakarta.validation.constraints.PositiveOrZero;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/watchlist")
public class WatchlistController {
    private final ListingRepository listingRepository;
    private final UserRepository userRepository;
    public WatchlistController(ListingRepository listingRepository,  UserRepository userRepository) {
        this.listingRepository = listingRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<Page<ListingDetailsDTO>> watchlist(
        Authentication authentication,
        @PositiveOrZero @RequestParam(value = "pageLen", required = false, defaultValue = "5") int count,
        @PositiveOrZero @RequestParam(value = "page", required = false, defaultValue = "0") int offset) {
        final var user = getUser(authentication);

        final var watched = this.listingRepository.findByWatchedBy(user, PageRequest.of(offset,count));
        final var out = watched.map(listing -> new ListingDetailsDTO(listing, listing.getUser()));
        return ResponseEntity.status(HttpStatus.OK).body(out);
    }

    @PostMapping("/{listingPubId}")
    public void watch(Authentication authentication, @PathVariable String listingPubId) {
        final var user = getUser(authentication);
        final var listing = this.listingRepository.findByPublicId(listingPubId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        // You cannot add your own listings to your watchlist.
        if (!listing.getUser().equals(user)) throw new ResponseStatusException(HttpStatus.FORBIDDEN);

        user.getWatchlist().add(listing);
        this.userRepository.save(user);
    }

    @DeleteMapping("/{listingPubId}")
    public void unwatch(Authentication authentication, @PathVariable String listingPubId) {
        final var user = getUser(authentication);
        final var listing = this.listingRepository.findByPublicId(listingPubId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        user.getWatchlist().remove(listing);
        this.userRepository.save(user);
    }

    private User getUser(Authentication authentication) {
        return JwtUtils.getUser(userRepository,authentication)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }
}
