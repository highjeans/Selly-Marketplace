package bham.team.team15.services;

import bham.team.team15.transfer.vms.OfferVM;
import bham.team.team15.entities.Listing;
import bham.team.team15.entities.Offer;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.ListingRepository;
import bham.team.team15.repositories.OfferRepository;
import jakarta.transaction.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

@Service
public class OfferService {
    final private OfferRepository offerRepository;

    public OfferService(OfferRepository repository) {
        this.offerRepository = repository;
    }

    @Transactional
    public Optional<Offer> createOffer(User user, OfferVM offerVM, ListingRepository listingRepository) {
        // check that user has not created more than 10 offers in the last 24 hours
        Instant yesterday_instant = Instant.now().minus(1, ChronoUnit.DAYS);
        Date yesterday = Date.from(yesterday_instant);
        long offersMadeIn24H = this.offerRepository.countOfferByUserAndMadeAtAfter(user,yesterday);
        // TODO: this appears to be allowing for 11 offers rather than 10, create mockup tests to ensure this doesn't happen
        if (offersMadeIn24H>10){
            return Optional.empty();
        }

        Optional<Listing> listing = listingRepository.findByPublicId(offerVM.getListingPubID());
        if (listing.isPresent() && listing.get().getUser().getId() != user.getId()) {
            Offer offer = new Offer(user, listing.orElseThrow(), offerVM.getMessage().trim(), new Date(), offerVM.getPrice(), offerVM.getPaymentMethod());
            this.offerRepository.save(offer);
            return Optional.of(offer);
        } else {
            return Optional.empty();
        }
    }

    public Optional<Offer> getOffer(UUID id) {
        return this.offerRepository.getOfferByOfferId(id);
    }

    @Transactional
    public ResponseEntity<String> acceptOffer(UUID userid, Offer offer) {
        return switch (offer.getState()) {
            case ACCEPTED -> ResponseEntity.badRequest().body("Offer already accepted!");
            case PENDING -> {
                if (userid == offer.getUser().getId()) {
                    yield ResponseEntity.badRequest().body("Can't accept your own offer!");
                } else {
                    offer.setState(Offer.OfferState.ACCEPTED);
                    this.offerRepository.save(offer);
                    yield ResponseEntity.ok("success");
                }
            }
            case DECLINED -> ResponseEntity.badRequest().body("Can't accept declined offer!");
        };
    }

    @Transactional
    public ResponseEntity<String> declineOffer(UUID userid, Offer offer) {
        // ensure that offer is first pending
        return switch (offer.getState()) {
            case ACCEPTED -> ResponseEntity.badRequest().body("Can't decline accepted offer!");
            case PENDING -> {
                if (userid == offer.getUser().getId()) {
                    yield ResponseEntity.badRequest().body("Can't decline your own offer!");
                } else {
                    offer.setState(Offer.OfferState.DECLINED);
                    this.offerRepository.save(offer);
                    yield ResponseEntity.ok("success");
                }
            }
            case DECLINED -> ResponseEntity.internalServerError().body("Offer already declined!");
        };
    }

    @Transactional
    public ResponseEntity<String> deleteOffer(Offer offer) {
        return switch (offer.getState()) {
            case ACCEPTED -> ResponseEntity.badRequest().body("Can't delete accepted offer!");
            case PENDING -> {
                this.offerRepository.delete(offer);
                yield ResponseEntity.ok("success");
            }
            case DECLINED -> ResponseEntity.internalServerError().body("Can't delete declined offer!");
        };
    }

    public List<Offer> getAllOffersBy(User user) {
        return this.offerRepository.getAllByUser(user);
    }

    public List<Offer> getOffersReceivedBy(User user) {
        return this.offerRepository.getAllByListing_UserOrderByMadeAtDesc(user);
    }

    public List<Offer> getOffersFor(String listingPubID) {
        return this.offerRepository.getAllByListing_PublicId(listingPubID);
    }
}
