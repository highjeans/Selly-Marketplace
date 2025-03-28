package bham.team.team15.transfer.dtos.listing;

import bham.team.team15.entities.ListingSpecific;

public class ListingSpecificDTO {

    private String name;
    private String value;

    public ListingSpecificDTO() {}

    public ListingSpecificDTO(String name, String value) {
        this.name = name;
        this.value = value;
    }

    public ListingSpecificDTO(ListingSpecific listingSpecific) {
        this(listingSpecific.getName(), listingSpecific.getValue());
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getValue() {
        return value;
    }

    public void setValue(String value) {
        this.value = value;
    }

}
