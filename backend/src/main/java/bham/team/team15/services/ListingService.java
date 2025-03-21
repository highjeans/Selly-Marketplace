package bham.team.team15.services;

import bham.team.team15.dtos.listing.ListingDTO;
import bham.team.team15.dtos.listing.ListingSpecificDTO;
import bham.team.team15.entities.Listing;
import bham.team.team15.entities.ListingPicture;
import bham.team.team15.entities.ListingSpecific;
import bham.team.team15.entities.Tag;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.ListingPictureRepository;
import bham.team.team15.repositories.ListingRepository;
import bham.team.team15.repositories.ListingSpecificRepository;
import bham.team.team15.repositories.TagRepository;
import jakarta.transaction.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.convert.converter.Converter;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.validation.annotation.Validated;

import java.util.*;
import java.util.function.BiFunction;

@Service
@Validated
public class ListingService {

    private final ListingRepository listingRepository;
    private final ListingSpecificRepository listingSpecificRepository;
    private final ListingPictureRepository listingPictureRepository;
    private final TagRepository tagRepository;

    private final TagService tagService;
    private final Logger logger = LoggerFactory.getLogger(ListingService.class);

    public ListingService(
        ListingRepository listingRepository,
        ListingSpecificRepository listingSpecificRepository,
        ListingPictureRepository listingPictureRepository,
        TagRepository tagRepository,
        TagService tagService
    ) {
        this.listingRepository = listingRepository;
        this.listingSpecificRepository = listingSpecificRepository;
        this.listingPictureRepository = listingPictureRepository;
        this.tagRepository = tagRepository;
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
    public Listing createListing(User user, ListingDTO listingDetails) {
        Listing listing = new Listing(
                user,
                generatePublicId(),
                listingDetails.getTitle(),
                listingDetails.getDescription(),
                listingDetails.getAskingPrice()
        );

        List<ListingSpecific> specifics = new ArrayList<>();
        for (ListingSpecificDTO specificVM : listingDetails.getSpecifics()) {
            specifics.add(new ListingSpecific(
                    listing,
                    specificVM.getName(),
                    specificVM.getValue()
            ));
        }

        listing.setSpecifics(specifics);

        // Register all tags and add them to the listing:
        final var tagSet = new HashSet<Tag>();
        for (@Tag.TagName String tagName : listingDetails.getTags()) {
            this.tagService.registerTag(tagName);
            final var toAdd = this.tagService.getTag(tagName);

            // If tagName was not already in the DB, registerTag created it.
            assert toAdd.isPresent();
            tagSet.add(toAdd.get());
        }
        listing.setTags(tagSet);

        listing.setListingPictures(new HashSet<>());
        listing.setPaymentMethods(new HashSet<>(listingDetails.getPaymentMethods()));

        listingRepository.save(listing);
        return listing;
    }

    @Transactional
    public void updateListing(String publicId, ListingDTO listingDetails) {
        Listing listing = listingRepository.findByPublicId(publicId)
                .orElseThrow(() -> new RuntimeException("Listing not found"));

        listing.setTitle(listingDetails.getTitle());
        listing.setDescription(listingDetails.getDescription());
        listing.setAskingPrice(listingDetails.getAskingPrice());

        listingSpecificRepository.deleteAll(listing.getSpecifics());

        List<ListingSpecific> specifics = new ArrayList<>();
        for (ListingSpecificDTO specificVM : listingDetails.getSpecifics()) {
            specifics.add(new ListingSpecific(
                    listing,
                    specificVM.getName(),
                    specificVM.getValue()
            ));
        }
        listing.setSpecifics(specifics);

        // Unregister all tags that are on the original but not the update VM:
        for (var tag : listing.getTags())
            if (!listingDetails.getTags().contains(tag.getTagName()))
                this.tagService.unRegisterTag(tag.getTagName());
        // Register all tags that are on the update VM but not the original:
        final var newTags = new HashSet<Tag>();
        for (var tagName : listingDetails.getTags()) {
            if (!listing.hasTagName(tagName)) this.tagService.registerTag(tagName);
            this.tagService.getTag(tagName).ifPresent(newTags::add);
        }
        listing.setTags(newTags);
        listing.setPaymentMethods(new HashSet<>(listingDetails.getPaymentMethods()));

        listingRepository.save(listing);
    }

    @Transactional
    public void deleteListing(String publicId) {
        Listing listing = listingRepository.findByPublicId(publicId)
                .orElseThrow(() -> new RuntimeException("Listing not found"));

        // Unregister all tags on the listing:
        for (var tag : listing.getTags())
            this.tagService.unRegisterTag(tag.getTagName());

        for (ListingSpecific specific : new ArrayList<>(listing.getSpecifics())) {
            listing.getSpecifics().remove(specific);
            specific.setListing(null);
        }

        for (ListingPicture picture : new ArrayList<>(listing.getListingPictures())) {
            listing.getListingPictures().remove(picture);
            picture.setListing(null);
        }

        for (Tag tag : new ArrayList<>(listing.getTags())) {
            listing.getTags().remove(tag);
        }

        listingRepository.save(listing);
        listingRepository.deleteByIdForReal(listing.getId());
    }

    public enum SearchType {TITLE, DESCRIPTION, TAG}
    @SuppressWarnings("Convert2Lambda")
    public static final Converter<String,SearchType> searchTypeConverter = new Converter<>() {
        @Override
        public SearchType convert(String source) {
            try {
                return SearchType.valueOf(source.toUpperCase());
            } catch (IllegalArgumentException e) {
                return null;
            }
        }
    };
    public Page<Listing> search(@NonNull String searchFor, @NonNull SearchType searchType, Pageable paging) {
        final BiFunction<String, Pageable, Page<Listing>> searchFunction = switch (searchType) {
            case TITLE -> this.listingRepository::findByTitleContainingIgnoreCase;
            case DESCRIPTION -> this.listingRepository::findByDescriptionContainingIgnoreCase;
            case TAG -> this.listingRepository::findByTags_NameContains;
        };

        return searchFunction.apply(searchFor, paging);
    }

    public Page<Listing> findAll(Pageable paging) {
        return this.listingRepository.findAll(paging);
    }
}
