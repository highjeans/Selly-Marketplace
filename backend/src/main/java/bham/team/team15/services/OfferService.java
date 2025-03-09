package bham.team.team15.services;

import bham.team.team15.controllers.helpers.offer.OfferVM;
import bham.team.team15.entities.Listing;
import bham.team.team15.entities.Offer;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.ListingRepository;
import bham.team.team15.repositories.OfferRepository;
import bham.team.team15.utils.PaymentMethod;
import jakarta.transaction.Transactional;

import java.util.Date;
import java.util.Optional;
import java.util.UUID;

import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;

@Service
public class OfferService {
    private OfferRepository offerRepository;

    public OfferService(OfferRepository repository) {
        this.offerRepository = repository;
    }

    @Transactional
    public Offer createOffer(
            User user, OfferVM offerVM, ListingRepository listingRepository) {
        Optional<Listing> listing = listingRepository.findByPublicId(offerVM.getListingPubID());
        Offer offer = new Offer(
                user,
                listing.orElseThrow(),
                offerVM.getMessage(),
                new Date(),
                offerVM.getPrice(),
                offerVM.getPaymentMethod()
                );
        this.offerRepository.save(offer);
        return offer;
    }

    @Transactional
    public Optional<Offer> getOffer(UUID id) {
        return this.offerRepository.getOfferByOfferId(id);
    }
}
