package bham.team.team15.entities;

import bham.team.team15.utils.PaymentMethod;
import jakarta.persistence.*;
import jakarta.validation.constraints.Positive;

import java.util.*;

import org.hibernate.annotations.ColumnDefault;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

@Entity
@Table(name = "listings")
public class Listing {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, updatable = false, length = 6)
    private String publicId;
    @Column(nullable = false, length = 32)
    private String title;
    @Column(nullable = false, length = 1000)
    private String description;
    @Positive
    @Column(nullable = false)
    private double askingPrice;
    @ColumnDefault("false")
    @Column(nullable = false)
    private boolean isSold = false;

    @OneToMany(mappedBy = "listing", cascade = CascadeType.ALL, fetch = FetchType.EAGER, orphanRemoval = true)
    private List<ListingSpecific> specifics;

    @ManyToMany(cascade = { CascadeType.DETACH, CascadeType.REFRESH }, fetch = FetchType.EAGER)
    @JoinTable
    private Set<Tag> tags = new HashSet<>();

    @OneToMany(mappedBy = "listing", cascade = CascadeType.ALL, fetch = FetchType.EAGER, orphanRemoval = true)
    private Set<ListingPicture> listingPictures;

    @ElementCollection(targetClass = PaymentMethod.class)
    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    @OnDelete(action = OnDeleteAction.CASCADE)
    Set<PaymentMethod> paymentMethods;

    @ManyToMany(mappedBy = "watchlist", cascade = { CascadeType.PERSIST, CascadeType.DETACH })
    private Set<User> watchedBy = new LinkedHashSet<>();

    public Set<User> getWatchedBy() {
        return watchedBy;
    }

    public void setWatchedBy(Set<User> watchedBy) {
        this.watchedBy = watchedBy;
    }

    public UUID getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getPublicId() {
        return publicId;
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

    public List<ListingSpecific> getSpecifics() {
        return specifics;
    }

    public void setSpecifics(List<ListingSpecific> specifics) {
        this.specifics = specifics;
    }

    public Set<PaymentMethod> getPaymentMethods() {
        return paymentMethods;
    }

    public void setPaymentMethods(Set<PaymentMethod> paymentMethods) {
        this.paymentMethods = paymentMethods;
    }

    public Listing() {
    }

    public Listing(User user, String publicId, String title, String description, double askingPrice) {
        this.user = user;
        this.publicId = publicId;
        this.title = title;
        this.description = description;
        this.askingPrice = askingPrice;
    }

    @Override
    public boolean equals(Object obj) {
        if (this == obj)
            return true;
        if (obj == null || getClass() != obj.getClass())
            return false;
        Listing listing = (Listing) obj;
        return id.equals(listing.id);
    }

    @Override
    public String toString() {
        return "Listing{" +
                "id=" + id +
                ", publicId='" + publicId + '\'' +
                ", title='" + title + '\'' +
                ", description='" + description + '\'' +
                ", askingPrice=" + askingPrice +
                '}';
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }

    public Set<Tag> getTags() {
        return tags;
    }

    public boolean hasTagName(@Tag.TagName String tagName) {
        for (var tag : this.getTags())
            if (tag.getTagName().equals(tagName))
                return true;
        return false;
    }

    public void setTags(Set<Tag> tags) {
        this.tags = tags;
    }

    public Set<ListingPicture> getListingPictures() {
        return this.listingPictures;
    }

    public void setListingPictures(Set<ListingPicture> listingPictures) {
        this.listingPictures = listingPictures;
    }

    public Listing addPicture(ListingPicture listingPicture) {
        this.listingPictures.add(listingPicture);
        listingPicture.setListing(this);
        return this;
    }

    public Listing removePicture(ListingPicture listingPicture) {
        this.listingPictures.remove(listingPicture);
        listingPicture.setListing(null);
        return this;
    }

    public boolean isSold() {
        return isSold;
    }

    public void setSold(boolean sold) {
        isSold = sold;
    }

}
