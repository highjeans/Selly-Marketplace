package bham.team.team15.services;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.Offer;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.OfferRepository;
import bham.team.team15.utils.PaymentMethod;
import jakarta.transaction.Transactional;
import java.util.Date;
import org.springframework.stereotype.Service;

@Service
public class OfferService {
  private OfferRepository offerRepository;

  public OfferService(OfferRepository repository) {
    this.offerRepository = repository;
  }

  @Transactional
  public Offer createOffer(
      User user, Listing listing, String message, Double price, PaymentMethod paymentMethod) {
    Offer offer = new Offer(user, listing, message, new Date(), price, paymentMethod);
    return offer;
  }
}
