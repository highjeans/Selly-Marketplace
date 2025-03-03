package bham.team.team15.services;

import bham.team.team15.controllers.helpers.listing.ListingVM;
import bham.team.team15.controllers.helpers.listing.ListingSpecificVM;
import bham.team.team15.entities.Listing;
import bham.team.team15.entities.ListingSpecific;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.ListingRepository;
import jakarta.transaction.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.validation.annotation.Validated;

import java.util.HashSet;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

@Service
@Validated
public class ListingService {

    private final ListingRepository listingRepository;
    private final Logger logger = LoggerFactory.getLogger(ListingService.class);

    public ListingService(ListingRepository listingRepository) {
        this.listingRepository = listingRepository;
    }

    private String generatePublicId() {
        return UUID.randomUUID().toString().substring(0, 6);
    }

    @Transactional
    public Optional<Listing> getListing(String publicId) {
        return listingRepository.findByPublicId(publicId);
    }

    @Transactional
    public Listing createListing(User user, ListingVM listingDetails) {
        Listing listing = new Listing(
                user,
                generatePublicId(),
                listingDetails.getTitle(),
                listingDetails.getDescription(),
                listingDetails.getAskingPrice()
        );

        Set<ListingSpecific> specifics = new HashSet<>();
        for (ListingSpecificVM specificVM : listingDetails.getSpecifics()) {
            specifics.add(new ListingSpecific(
                    listing,
                    specificVM.getName(),
                    specificVM.getValue()
            ));
        }

        listing.setSpecifics(specifics);
        listingRepository.save(listing);
        return listing;
    }

    @Transactional
    public void updateListing(String publicId, ListingVM listingDetails) {
        Listing listing = listingRepository.findByPublicId(publicId)
                .orElseThrow(() -> new RuntimeException("Listing not found"));

        listing.setTitle(listingDetails.getTitle());
        listing.setDescription(listingDetails.getDescription());
        listing.setAskingPrice(listingDetails.getAskingPrice());

        Set<ListingSpecific> specifics = new HashSet<>();
        for (ListingSpecificVM specificVM : listingDetails.getSpecifics()) {
            specifics.add(new ListingSpecific(
                    listing,
                    specificVM.getName(),
                    specificVM.getValue()
            ));
        }

        listing.setSpecifics(specifics);
        listingRepository.save(listing);
    }

    @Transactional
    public void deleteListing(String publicId) {
        Listing listing = listingRepository.findByPublicId(publicId)
                .orElseThrow(() -> new RuntimeException("Listing not found"));

        listingRepository.delete(listing);
    }

}
