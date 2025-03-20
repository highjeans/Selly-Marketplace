package bham.team.team15.dtos;

import bham.team.team15.entities.ListingPicture;
import bham.team.team15.entities.Offer;

import java.io.Serializable;
import java.util.Optional;

public class OfferCardDTO implements Serializable {
    public String listingTitle;
    public String makerName;
    public Double makerRating;
    public Optional<byte[]> listingPicture;

    public OfferCardDTO(Offer offer) {
        this.listingTitle = offer.getListing().getTitle();
        this.makerName = offer.getListing().getUser().getFullName();
        // TODO: set this to the user's actual rating
        this.makerRating = 1.0;
        var listingPictures = offer.getListing().getListingPictures().stream();
        var firstPicture = listingPictures.filter(p -> p.getPosition() == 0).findFirst();
        this.listingPicture = firstPicture.map(ListingPicture::getPicture);
    }

    public Optional<byte[]> getListingPicture() {
        return listingPicture;
    }

    public void setListingPicture(Optional<byte[]> listingPicture) {
        this.listingPicture = listingPicture;
    }

    public Double getMakerRating() {
        return makerRating;
    }

    public void setMakerRating(Double makerRating) {
        this.makerRating = makerRating;
    }

    public String getMakerName() {
        return makerName;
    }

    public void setMakerName(String makerName) {
        this.makerName = makerName;
    }

    public String getListingTitle() {
        return listingTitle;
    }

    public void setListingTitle(String listingTitle) {
        this.listingTitle = listingTitle;
    }
}
