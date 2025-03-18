package bham.team.team15.dtos.listing;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.Tag;
import bham.team.team15.utils.PaymentMethod;
import com.fasterxml.jackson.annotation.JsonCreator;

import java.util.List;

public class ListingDTO {

    private String title;
    private String description;
    private double askingPrice;
    private List<ListingSpecificDTO> specifics;
    private List<@Tag.TagName String> tags;
    private List<PaymentMethod> paymentMethods;

    public ListingDTO() {}

    public ListingDTO(String title, String description, double askingPrice, List<ListingSpecificDTO> specifics, List<@Tag.TagName String> tags, List<PaymentMethod> paymentMethods) {
        this.title = title;
        this.description = description;
        this.askingPrice = askingPrice;
        this.specifics = specifics;
        this.tags = tags;
        this.paymentMethods = paymentMethods;
    }

    public ListingDTO(Listing listing) {
        this(
            listing.getTitle(),
            listing.getDescription(),
            listing.getAskingPrice(),
            listing.getSpecifics().stream().map(ListingSpecificDTO::new).toList(),
            listing.getTags().stream().map(Tag::getTagName).toList(),
            listing.getPaymentMethods().stream().toList()
        );
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public double getAskingPrice() {
        return askingPrice;
    }

    public void setAskingPrice(double askingPrice) {
        this.askingPrice = askingPrice;
    }

    public List<ListingSpecificDTO> getSpecifics() {
        return specifics;
    }

    public void setSpecifics(List<ListingSpecificDTO> specifics) {
        this.specifics = specifics;
    }

    public List<String> getTags() {
        return tags;
    }

    public void setTags(List<String> tags) {
        this.tags = tags;
    }

    public List<PaymentMethod> getPaymentMethods() {
        return paymentMethods;
    }

    public void setPaymentMethods(List<PaymentMethod> paymentMethods) {
        this.paymentMethods = paymentMethods;
    }
}
