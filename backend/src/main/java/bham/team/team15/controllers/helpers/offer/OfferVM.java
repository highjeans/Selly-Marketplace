package bham.team.team15.controllers.helpers.offer;

import bham.team.team15.utils.PaymentMethod;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import org.hibernate.validator.constraints.Length;

public class OfferVM {
    private String message;

    @Length(min = 6, max = 6)
    private String listingPubID;

    @NotNull
    private Double price;
    @NotNull
    private PaymentMethod paymentMethod;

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
}
