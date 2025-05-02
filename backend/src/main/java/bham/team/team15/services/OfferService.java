package bham.team.team15.services;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.Offer;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.OfferRepository;
import bham.team.team15.transfer.vms.OfferVM;
import jakarta.transaction.Transactional;

import org.springframework.data.util.Pair;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class OfferService {
    final private OfferRepository offerRepository;

    public OfferService(OfferRepository repository) {
        this.offerRepository = repository;
    }

    @Transactional
    public Offer createOffer(User user, OfferVM offerVM, Listing listing) {

        Offer offer = new Offer(user, listing, offerVM.getMessage().trim(), new Date(), offerVM.getPrice(),
                offerVM.getPaymentMethod());
        return this.offerRepository.save(offer);
    }

    public Optional<Offer> getOffer(UUID id) {
        return this.offerRepository.getOfferByOfferId(id);
    }

    @Transactional
    public Pair<ResponseEntity<String>, List<User>> acceptOffer(UUID userid, Offer offer) {
        return switch (offer.getState()) {
            case ACCEPTED -> Pair.of(ResponseEntity.badRequest().body("Offer already accepted!"), new ArrayList<>());
            case PENDING -> {
                if (userid == offer.getUser().getId()) {
                    yield Pair.of(ResponseEntity.badRequest().body("Can't accept your own offer!"), new ArrayList<>());
                } else {
                    offer.setState(Offer.OfferState.ACCEPTED);
                    this.offerRepository.save(offer);

                    List<User> declinedUsers = this.offerRepository
                            .getOffersByListingAndStateAndUserNot(offer.getListing(), Offer.OfferState.PENDING,
                                    offer.getUser())
                            .stream().map(Offer::getUser).toList();

                    // get all the remaining pending offers' users as we need to notify them
                    this.offerRepository.declineAllOffersByListing(offer.getListing());
                    yield Pair.of(ResponseEntity.ok("success"), declinedUsers);
                }
            }
            case DECLINED ->
                Pair.of(ResponseEntity.badRequest().body("Can't accept declined offer!"), new ArrayList<>());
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
