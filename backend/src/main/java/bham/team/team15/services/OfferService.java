package bham.team.team15.services;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.Offer;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.OfferRepository;
import bham.team.team15.utils.PaymentMethod;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Date;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

@Service
public class OfferService {
    private OfferRepository offerRepository;

    public OfferService(OfferRepository repository) {
        this.offerRepository = repository;
    }

    private String generatePublicId() {
        return UUID.randomUUID().toString().substring(0, 12);
    }

    @Transactional
    public Offer createOffer(User user, Listing listing, String message, Double price, Set<PaymentMethod> paymentMethods) {
        Offer offer = new Offer(
                user, listing, message, new Date(), price, paymentMethods
        );
        return offer;
    }
}
