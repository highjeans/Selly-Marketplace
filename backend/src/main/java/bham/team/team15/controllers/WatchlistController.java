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
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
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
        final User user = JwtUtils.getUser(userRepository, authentication)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        final var watched = this.listingRepository.findByWatchedBy(user, PageRequest.of(offset,count));
        final var out = watched.map(listing -> new ListingDetailsDTO(listing, listing.getUser()));
        return ResponseEntity.status(HttpStatus.OK).body(out);
    }
}
