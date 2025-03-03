package bham.team.team15.services;

import bham.team.team15.controllers.helpers.listing.CreateListingVM;
import bham.team.team15.controllers.helpers.listing.ListingSpecificVM;
import bham.team.team15.controllers.helpers.listing.UpdateListingVM;
import bham.team.team15.entities.Listing;
import bham.team.team15.entities.ListingSpecific;
import bham.team.team15.entities.Tag;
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
    private final TagService tagService;
    private final Logger logger = LoggerFactory.getLogger(ListingService.class);

    public ListingService(ListingRepository listingRepository, TagService tagService) {
        this.listingRepository = listingRepository;
        this.tagService = tagService;
    }

    private String generatePublicId() {
        return UUID.randomUUID().toString().substring(0, 6);
    }

    @Transactional
    public Optional<Listing> getListing(String publicId) {
        return listingRepository.findByPublicId(publicId);
    }

    @Transactional
    public Listing createListing(User user, CreateListingVM createListingVM) {
        Listing listing = new Listing(
                user,
                generatePublicId(),
                createListingVM.getTitle(),
                createListingVM.getDescription(),
                createListingVM.getAskingPrice()
        );

        Set<ListingSpecific> specifics = new HashSet<>();
        for (ListingSpecificVM specificVM : createListingVM.getSpecifics()) {
            specifics.add(new ListingSpecific(
                    listing,
                    specificVM.getName(),
                    specificVM.getValue()
            ));
        }

        listing.setSpecifics(specifics);

        // Register all tags and add them to the listing:
        final var tagSet = new HashSet<Tag>();
        for (@Tag.TagName String tagName : createListingVM.getTags()) {
            this.tagService.registerTag(tagName);
            final var toAdd = this.tagService.getTag(tagName);

            // If tagName was not already in the DB, registerTag created it.
            assert toAdd.isPresent();
            tagSet.add(toAdd.get());
        }
        listing.setTags(tagSet);

        listingRepository.save(listing);
        return listing;
    }

    @Transactional
    public void updateListing(UpdateListingVM updateListingVM) {
        Listing listing = listingRepository.findByPublicId(updateListingVM.getPublicId())
                .orElseThrow(() -> new RuntimeException("Listing not found"));

        listing.setTitle(updateListingVM.getTitle());
        listing.setDescription(updateListingVM.getDescription());
        listing.setAskingPrice(updateListingVM.getAskingPrice());

        Set<ListingSpecific> specifics = new HashSet<>();
        for (ListingSpecificVM specificVM : updateListingVM.getSpecifics()) {
            specifics.add(new ListingSpecific(
                    listing,
                    specificVM.getName(),
                    specificVM.getValue()
            ));
        }

        // Unregister all tags that are on the original but not the update VM:
        for (var tag : listing.getTags())
            if (!updateListingVM.getTags().contains(tag.getTagName()))
                this.tagService.unRegisterTag(tag.getTagName());
        // Register all tags that are on the update VM but not the original:
        final var newTags = new HashSet<Tag>();
        for (var tagName : updateListingVM.getTags())
            if (!listing.hasTagName(tagName)) {
                this.tagService.unRegisterTag(tagName);
                this.tagService.getTag(tagName).ifPresent(newTags::add);
            }
        listing.setTags(newTags);
        // Convert all tag names to tags:

        listing.setSpecifics(specifics);
        listingRepository.save(listing);
    }

    @Transactional
    public void deleteListing(String publicId) {
        Listing listing = listingRepository.findByPublicId(publicId)
                .orElseThrow(() -> new RuntimeException("Listing not found"));

        // Unregister all tags on the listing:
        for (var tag : listing.getTags())
            this.tagService.unRegisterTag(tag.getTagName());

        listingRepository.delete(listing);
    }

}
