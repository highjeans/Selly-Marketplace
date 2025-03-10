package bham.team.team15.entities;

import bham.team.team15.controllers.helpers.offer.OfferVM;
import bham.team.team15.repositories.ListingRepository;
import bham.team.team15.utils.PaymentMethod;
import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Positive;
import org.hibernate.validator.constraints.Length;

import java.util.Date;
import java.util.Optional;
import java.util.UUID;

@Entity
@Table(name = "offers")
public class Offer {
    public enum OfferState {
        PENDING,
        ACCEPTED,
        DECLINED
    }


    public Offer(
            User user,
            Listing listing,
            String message,
            Date currentTime,
            Double price,
            PaymentMethod paymentMethod) {
        this.user = user;
        this.listing = listing;
        this.message = message;
        this.madeAt = currentTime;
        this.price = price;
        this.paymentMethod = paymentMethod;
        this.state = OfferState.PENDING;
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

    @Column(nullable = false)
    @Length(max = 512)
    private String message;

    @Temporal(TemporalType.TIMESTAMP)
    private Date madeAt;

    @Positive
    @Column(nullable = false)
    private double price;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    PaymentMethod paymentMethod;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    OfferState state;

    public double getPrice() {
        return price;
    }

    public void setPrice(double price) {
        this.price = price;
    }

    public OfferState getState() {
        return state;
    }

    public void setState(OfferState state) {
        this.state = state;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public Listing getListing() {
        return listing;
    }

    public void setListing(Listing listing) {
        this.listing = listing;
    }

    public PaymentMethod getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(PaymentMethod paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public UUID getOfferId() {
        return offerId;
    }

    public void setOfferId(UUID offerId) {
        this.offerId = offerId;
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

    public double getprice() {
        return price;
    }

    public void setprice(double price) {
        this.price = price;
    }
}
