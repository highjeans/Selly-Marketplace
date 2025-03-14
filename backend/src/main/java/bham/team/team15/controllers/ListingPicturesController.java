package bham.team.team15.controllers;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.ListingPicture;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.ListingRepository;
import bham.team.team15.repositories.UserRepository;
import bham.team.team15.services.ListingPictureService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

@RestController
@RequestMapping("/listing-pictures")
public class ListingPicturesController {

    private final ListingPictureService listingPictureService;
    private final ListingRepository listingRepository;
    private final UserRepository userRepository;

    public ListingPicturesController(UserRepository userRepository, ListingPictureService listingPictureService, ListingRepository listingRepository) {
        this.userRepository = userRepository;
        this.listingPictureService = listingPictureService;
        this.listingRepository = listingRepository;
    }

    // Get List of all ListingPictures
    @GetMapping("/all")
    public ResponseEntity<List<ListingPicture>> getAll() {
        List<ListingPicture> users = listingPictureService.getAll();
        return ResponseEntity.ok(users);
    }

    @GetMapping("/{id}")
    public Optional<ListingPicture> getListingPicture(@PathVariable("id") Long id) {
        Optional<ListingPicture> listingPicture = listingPictureService.getById(id);
        System.out.println(listingPicture.isEmpty());
        return listingPicture;
    }

    @GetMapping("/listing/{id}")
    public ResponseEntity<List<ListingPicture>> getListingPicturesByListingId(@PathVariable("id") String id) {
        Optional<Listing> listing = listingRepository.findByPublicId(id);
        if (listing.isPresent()) {
            List<ListingPicture> listingPictures = new ArrayList<>();
            Set<ListingPicture> listingPicturesSet = listing.get().getListingPictures();
            System.out.println("Found " + listingPicturesSet.size() + " images");
            listingPictures.addAll(listingPicturesSet);
            System.out.println("Sending " + listingPictures.size() + " images");
            return new ResponseEntity<>(listingPictures, HttpStatus.OK);
        }
        throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Listing not found");
    }

    @PostMapping("/{id}")
    public ResponseEntity<ListingPicture> createListingPicture(Authentication authentication, @PathVariable("id") String pubListingId, @RequestBody ListingPicture listingPicture) {
        User currentUser = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject()).orElseThrow();
        if (listingRepository.findByPublicId(pubListingId).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Listing not found");
        } else if (listingPicture.getPosition() < 0 || listingPicture.getPosition() > 19) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid position");
        } else {
            UUID listingId = listingRepository.findByPublicId(pubListingId).get().getId();
            Listing listing = listingRepository.findById(listingId).get();

            // Check they own the related listing
            if (!listing.getUser().getId().equals(currentUser.getId())) {
                return new ResponseEntity<>(HttpStatus.FORBIDDEN);
            }

            listingPicture.setListing(listingRepository.findById(listingId).get());
            listingPictureService.createListingPicture(listingPicture);
            return new ResponseEntity<>(listingPicture, HttpStatus.CREATED);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Long> deleteListingPicture(Authentication authentication, @PathVariable("id") Long id) {
        User currentUser = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject()).orElseThrow();
        ListingPicture picture = listingPictureService.getById(id).get();

        if (!picture.getListing().getUser().getId().equals(currentUser.getId())) {
            return new ResponseEntity<>(HttpStatus.FORBIDDEN);
        }

        boolean deleted = listingPictureService.delete(id);
        if (deleted) {
            return new ResponseEntity<>(id, HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<ListingPicture> updateListingPicture(Authentication authentication, @PathVariable("id") Long id, @RequestBody ListingPicture newPicture) {
        User currentUser = userRepository.findByEmail(((Jwt) authentication.getPrincipal()).getSubject()).orElseThrow();
        if (listingPictureService.getById(id).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        } else if (!Objects.equals(id, newPicture.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Id in url and request body must be the same");
        } else {
            ListingPicture oldPicture = listingPictureService.getById(id).get();
            Listing listing = oldPicture.getListing();
            // Check they own the related listing
            System.out.println("Listing user id: " + listing.getUser().getId());
            System.out.println("Current user id: " + currentUser.getId());
            if (!listing.getUser().getId().equals(currentUser.getId())) {
                return new ResponseEntity<>(HttpStatus.FORBIDDEN);
            }

            // If they do then update the position
            oldPicture.setPosition(newPicture.getPosition());
            listingPictureService.updateListingPicture(oldPicture);
            return new ResponseEntity<>(oldPicture, HttpStatus.OK);
        }
    }

}
