package bham.team.team15.controllers;

import bham.team.team15.entities.ListingPicture;
import bham.team.team15.services.ListingPictureService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/listing-pictures")
public class ListingPicturesController {

    private final ListingPictureService listingPictureService;

    public ListingPicturesController(ListingPictureService listingPictureService) {
        this.listingPictureService = listingPictureService;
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
        return listingPicture;
    }

    @PostMapping
    public ResponseEntity<ListingPicture> createListingPicture(@RequestParam("picture") MultipartFile picture, @RequestParam("position") int position) {
        if (position < 0 || position > 19) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid position");
        } else {
            ListingPicture newListingPicture = listingPictureService.createListingPicture(picture, position);
            return new ResponseEntity<>(newListingPicture, HttpStatus.CREATED);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Long> deleteListingPicture(@PathVariable("id") long id) {
        boolean deleted = listingPictureService.delete(id);
        if (deleted) {
            return new ResponseEntity<>(id, HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<ListingPicture> updateListingPicture(@PathVariable("id") long id, @RequestBody ListingPicture picture) {
        if (listingPictureService.getById(id).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        } else if (id != picture.getId()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Id in url and request body must be the same");
        } else {
            listingPictureService.updateListingPicture(picture);
            return new ResponseEntity<>(picture, HttpStatus.OK);
        }
    }

}
