package bham.team.team15.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

import java.util.Arrays;

@Entity
@Table(name = "listing_pictures")
public class ListingPicture {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Lob
    @Column(name = "picture", nullable = false)
    private byte[] picture;

    @Column(name = "position", nullable = false)
    @Min(0) @Max(19)
    private Integer position;

    // Listing the Picture belongs to
    @ManyToOne
    @JoinColumn(name = "listing_id", nullable = false)
    @JsonIgnore
    private Listing listing;

    public ListingPicture() {}

    public ListingPicture(byte[] picture, Integer position) {
        this.picture = picture;
        this.position = position;
    }

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public byte[] getPicture() {
        return picture;
    }

    public void setPicture(byte[] picture) {
        this.picture = picture;
    }

    public Integer getPosition() {
        return position;
    }

    public void setPosition(Integer position) {
        this.position = position;
    }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) return true;
        if (obj == null || getClass() != obj.getClass()) return false;
        ListingPicture listingPicture = (ListingPicture) obj;
        return id.equals(listingPicture.id);
    }

    @Override
    public String toString() {
        return "ListingPicture{" +
                "id=" + getId() +
                ", picture='" + Arrays.toString(getPicture()) + "'" +
                ", position='" + getPosition() + "'" +
                "}";
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }

    public void setListing(Listing listing) {
        this.listing = listing;
    }

    public Listing getListing() {
        return listing;
    }
}

