package bham.team.team15.entities;

import bham.team.team15.utils.PaymentMethod;
import jakarta.persistence.*;
import jakarta.validation.constraints.Positive;
import java.util.Date;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "offers")
public class Offer {
  public enum OfferState {
    PENDING,
    ACCEPTED,
    DECLINED
  }

  public Offer() {}

  public Offer(
      User user,
      Listing listing,
      String message,
      Date currentTime,
      Double price,
      Set<PaymentMethod> paymentMethods) {
    this.user = user;
    this.listing = listing;
    this.message = message;
    this.madeAt = currentTime;
    this.offerPrice = price;
    this.paymentMethods = paymentMethods;
    this.offerState = OfferState.PENDING;
  }

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(nullable = false, updatable = false)
  private UUID offerId;

  // Person who made the offer
  @ManyToOne
  @JoinColumn(name = "user_id")
  private User user;

  // What product the offer is being made for
  @ManyToOne
  @JoinColumn(name = "offer_for")
  private Listing listing;

  @Column(nullable = false, updatable = true)
  private String message;

  @Temporal(TemporalType.TIMESTAMP)
  private Date madeAt;

  @Positive
  @Column(nullable = false)
  private double offerPrice;

  @ElementCollection(targetClass = PaymentMethod.class)
  @Column(nullable = false)
  @Enumerated(EnumType.STRING)
  Set<PaymentMethod> paymentMethods;

  @Column(nullable = false)
  @Enumerated(EnumType.STRING)
  OfferState offerState;

  public OfferState getOfferState() {
    return offerState;
  }

  public void setOfferState(OfferState offerState) {
    this.offerState = offerState;
  }

  public UUID getOfferId() {
    return offerId;
  }

  public void setOfferId(UUID offerId) {
    this.offerId = offerId;
  }

  public Set<PaymentMethod> getPaymentMethods() {
    return paymentMethods;
  }

  public void setPaymentMethods(Set<PaymentMethod> paymentMethods) {
    this.paymentMethods = paymentMethods;
  }

  public String getMessage() {
    return message;
  }

  public void setMessage(String message) {
    this.message = message;
  }

  public Date getMadeAt() {
    return madeAt;
  }

  public void setMadeAt(Date madeAt) {
    this.madeAt = madeAt;
  }

  public double getOfferPrice() {
    return offerPrice;
  }

  public void setOfferPrice(double offerPrice) {
    this.offerPrice = offerPrice;
  }
}
