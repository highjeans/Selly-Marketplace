package bham.team.team15.controllers.helpers.listing;

import bham.team.team15.entities.Tag;
import bham.team.team15.utils.PaymentMethod;

import java.util.List;

public class ListingVM {

    private String title;
    private String description;
    private double askingPrice;
    private ListingSpecificVM[] specifics;
    private List<@Tag.TagName String> tags;
    private List<PaymentMethod> paymentMethods;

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

    public ListingSpecificVM[] getSpecifics() {
        return specifics;
    }

    public void setSpecifics(ListingSpecificVM[] specifics) {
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
