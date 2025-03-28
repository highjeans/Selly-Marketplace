package bham.team.team15.transfer.dtos;

import bham.team.team15.entities.ListingPicture;
import bham.team.team15.entities.Offer;
import bham.team.team15.entities.Offer.OfferState;
import bham.team.team15.repositories.ReviewRepository;
import bham.team.team15.utils.PaymentMethod;

import java.io.Serializable;
import java.util.Optional;
import java.util.UUID;

public class OfferCardDTO implements Serializable {
    private UUID offerId;
    private Double price;
    private PaymentMethod paymentMethod;
    private String listingTitle;
    private UUID makerID;
    private String makerName;
    private Double makerRating;
    private String message;
    private String listingPubID;
    private OfferState offerState;

    public OfferCardDTO(Offer offer, ReviewRepository reviewRepository) {
        this.offerId = offer.getOfferId();
        this.price = offer.getPrice();
        this.paymentMethod = offer.getPaymentMethod();
        this.listingTitle = offer.getListing().getTitle();
        this.makerID = offer.getUser().getId();
        this.makerName = offer.getUser().getFullName();
        this.makerRating = reviewRepository.findAverageRatingByReviewee(offer.getUser());
        this.message = offer.getMessage();
        this.listingPubID = offer.getListing().getPublicId();
        this.offerState = offer.getState();
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public PaymentMethod getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(PaymentMethod paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getListingTitle() {
        return listingTitle;
    }

    public void setListingTitle(String listingTitle) {
        this.listingTitle = listingTitle;
    }

    public UUID getMakerID() {
        return makerID;
    }

    public void setMakerID(UUID makerID) {
        this.makerID = makerID;
    }

    public String getMakerName() {
        return makerName;
    }

    public void setMakerName(String makerName) {
        this.makerName = makerName;
    }

    public Double getMakerRating() {
        return makerRating;
    }

    public void setMakerRating(Double makerRating) {
        this.makerRating = makerRating;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getListingPubID() {
        return listingPubID;
    }

    public void setListingPubID(String listingPubID) {
        this.listingPubID = listingPubID;
    }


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
}
