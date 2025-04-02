package bham.team.team15.entities;

import jakarta.persistence.*;

import java.io.Serializable;
import java.util.UUID;

@Entity
@Table(name = "listing_specifics")
public class ListingSpecific implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne
    @JoinColumn(name = "listing_id", nullable = false)
    private Listing listing;

    @Column(nullable = false, length = 32) private String name;
    @Column(nullable = false, length = 32) private String value;

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setListing(Listing listing) {
        this.listing = listing;
    }

    public Listing getListing() {
        return listing;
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

    public ListingSpecific() {
    }

    public ListingSpecific(Listing listing, String name, String value) {
        this.listing = listing;
        this.name = name;
        this.value = value;
    }

    @Override
    public String toString() {
        return "ListingSpecific{" +
                "id=" + id +
                ", listing=" + listing.getId() +
                ", name='" + name + '\'' +
                ", value='" + value + '\'' +
                '}';
    }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) return true;
        if (obj == null || getClass() != obj.getClass()) return false;
        ListingSpecific specific = (ListingSpecific) obj;
        return id.equals(specific.id);
    }


}
