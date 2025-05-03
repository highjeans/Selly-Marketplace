package bham.team.team15.controllers;

import bham.team.team15.entities.Listing;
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

        final var watched = this.listingRepository.findByWatchedByAndIsSoldFalse(user, PageRequest.of(offset, count));
        final var out = watched.map(listing -> new ListingDetailsDTO(listing, listing.getUser(), -1));
        return ResponseEntity.status(HttpStatus.OK).body(out);
    }

    @GetMapping("/{listingPubId}")
    public void isWatched(Authentication authentication, @PathVariable String listingPubId) {
        final var user = getUser(authentication);
        // If the user's watchlist doesn't contain this listing then 404.
        // 404 represents "the listing isn't watched by the given user".
        if (user.getWatchlist().stream().noneMatch(listing -> listing.getPublicId().equals(listingPubId)))
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    }

    @PostMapping("/{listingPubId}")
    public void watch(Authentication authentication, @PathVariable String listingPubId) {
        final var user = getUser(authentication);
        final var listing = getListing(listingPubId);

        // You cannot add your own listings to your watchlist.
        if (!listing.getUser().equals(user)) throw new ResponseStatusException(HttpStatus.FORBIDDEN);

        user.getWatchlist().add(listing);
        this.userRepository.save(user);
    }

    // Might be better to use a slightly different route somehow rather than a different method
    @PutMapping("/{listingPubId}")
    public void toggle(Authentication authentication, @PathVariable String listingPubId) {
        final var user = getUser(authentication);

        // Attempt to remove the Listing from the user's watchlist
        final var removed = user
            .getWatchlist()
            .removeIf(listing -> listing.getPublicId().equals(listingPubId));

        // If that failed then it must be that the listing should be added instead.
        if (!removed) {
            final var listing = getListing(listingPubId);
            user.getWatchlist().add(listing);
        }

        this.userRepository.save(user);
    }

    @DeleteMapping("/{listingPubId}")
    public void unwatch(Authentication authentication, @PathVariable String listingPubId) {
        final var user = getUser(authentication);
        final var listing = getListing(listingPubId);

        user.getWatchlist().remove(listing);
        this.userRepository.save(user);
    }

    private User getUser(Authentication authentication) throws ResponseStatusException {
        return JwtUtils.getUser(userRepository,authentication)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    private Listing getListing(String listingPubId) throws ResponseStatusException {
        return this.listingRepository.findByPublicId(listingPubId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }
}
