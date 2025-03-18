package bham.team.team15.controllers;

import bham.team.team15.dtos.listing.ListingDetailsDTO;
import bham.team.team15.dtos.listing.ListingSpecificDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.NonNull;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import bham.team.team15.entities.Listing;
import bham.team.team15.services.ListingService;
import jakarta.validation.constraints.PositiveOrZero;

@RestController
@RequestMapping("/search")
public class SearchController {
    private final ListingService listingService;

    public SearchController(ListingService listingService) {
        this.listingService = listingService;
    }

    @GetMapping("/{searchType}/{searchFor}")
    public ResponseEntity<Page<ListingDetailsDTO>> search(
            Authentication auth,
            @PathVariable("searchType") @NonNull String searchTypeStr,
            @PathVariable("searchFor") @NonNull String searchFor,
            @PositiveOrZero @RequestParam(value = "pageLen", required = false, defaultValue = "5") int count,
            @PositiveOrZero @RequestParam(value = "page", required = false, defaultValue = "0") int offset) {
        final String errMsg = "Invalid search type! Must be one of: title, description, tag";
        final var searchType = ListingService.searchTypeConverter.convert(searchTypeStr);
        if (searchType == null)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, errMsg);

        final var page = anonymiseListings(auth == null, this.listingService
                .search(searchFor, searchType, PageRequest.of(offset, count)));

        return ResponseEntity.status(HttpStatus.OK).body(page);
    }

    @GetMapping("/all")
    public Page<ListingDetailsDTO> all(
            Authentication auth,
            @PositiveOrZero @RequestParam(value = "pageLen", required = false, defaultValue = "5") int count,
            @PositiveOrZero @RequestParam(value = "page", required = false, defaultValue = "0") int offset) {
        return anonymiseListings(auth == null, this.listingService.findAll(PageRequest.of(offset, count)));
    }

    private Page<ListingDetailsDTO> anonymiseListings(boolean hide, Page<Listing> data) {
        return data.map(listing -> {
            final var pub = new ListingDetailsDTO(listing, listing.getUser());
            if (hide) {
                pub.setAuthorName(null);
                pub.setAuthorAvatar(null);
            }
            return pub;
        });
    }

}
