package bham.team.team15.dtos;

import bham.team.team15.entities.Offer;
import bham.team.team15.entities.Offer.OfferState;

import java.io.Serializable;
import java.util.UUID;

public class OfferDTO implements Serializable {
    private UUID offerMaker;
    private String message;
    private OfferState state;
    private String listingPubID;

    public OfferDTO (Offer offer){
        this.offerMaker = offer.getUser().getId();
        this.message = offer.getMessage();
        this.state = offer.getState();
        this.listingPubID = offer.getListing().getPublicId();
    }

    public UUID getOfferMaker() {
        return offerMaker;
    }

    public void setOfferMaker(UUID offerMaker) {
        this.offerMaker = offerMaker;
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

}
