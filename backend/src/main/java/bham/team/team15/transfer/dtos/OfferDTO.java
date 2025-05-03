package bham.team.team15.transfer.dtos;

import bham.team.team15.entities.Offer;
import bham.team.team15.entities.Offer.OfferState;
import bham.team.team15.utils.PaymentMethod;

import java.io.Serializable;
import java.util.Date;
import java.util.UUID;

public class OfferDTO implements Serializable {
    private UUID offerid;
    private UUID offerMakerid;
    private Double price;
    private PaymentMethod paymentMethod;
    private String message;
    private OfferState state;
    private String listingPubID;
    private Date madeAt;

    public OfferDTO(Offer offer) {
        this.offerid = offer.getOfferId();
        this.offerMakerid = offer.getUser().getId();
        this.price = offer.getPrice();
        this.paymentMethod = offer.getPaymentMethod();
        this.message = offer.getMessage();
        this.state = offer.getState();
        this.listingPubID = offer.getListing().getPublicId();
        this.madeAt = offer.getMadeAt();
    }

    public UUID getOfferid() {
        return offerid;
    }

    public void setOfferid(UUID offerid) {
        this.offerid = offerid;
    }

    public UUID getOfferMakerid() {
        return offerMakerid;
    }

    public void setOfferMakerid(UUID offerMakerid) {
        this.offerMakerid = offerMakerid;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public OfferState getState() {
        return state;
    }

    public void setState(OfferState state) {
        this.state = state;
    }

    public String getListingPubID() {
        return listingPubID;
    }

    public void setListingPubID(String listingPubID) {
        this.listingPubID = listingPubID;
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

    public Date getMadeAt() {
        return madeAt;
    }

    public void setMadeAt(Date madeAt) {
        this.madeAt = madeAt;
    }
}
