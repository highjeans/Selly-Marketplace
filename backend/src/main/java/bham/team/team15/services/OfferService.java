package bham.team.team15.services;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.Offer;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.OfferRepository;
import bham.team.team15.transfer.vms.OfferVM;
import jakarta.transaction.Transactional;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class OfferService {
    final private OfferRepository offerRepository;

    public OfferService(OfferRepository repository) {
        this.offerRepository = repository;
    }

    @Transactional
    public Offer createOffer(User user, OfferVM offerVM, Listing listing) {

            Offer offer = new Offer(user, listing, offerVM.getMessage().trim(), new Date(), offerVM.getPrice(), offerVM.getPaymentMethod());
            return this.offerRepository.save(offer);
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
                    this.offerRepository.declineAllOffersByListing(offer.getListing());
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
