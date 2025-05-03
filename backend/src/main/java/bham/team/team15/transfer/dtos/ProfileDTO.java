package bham.team.team15.transfer.dtos;

import bham.team.team15.entities.Profile;

import java.io.Serializable;

public class ProfileDTO implements Serializable {
    private String displayName;
    private String contact;
    private String paymentType;
    private String bio;
    private byte[] profileImage;
    private String id;
    private Double rating;

    public Double getRating() {
        return rating;
    }

    public void setRating(Double rating) {
        this.rating = rating;
    }

    public ProfileDTO(String displayName, String contact, String paymentType, String bio, byte[] profileImage,
            String id, Double rating) {
        this.displayName = displayName;
        this.contact = contact;
        this.paymentType = paymentType;
        this.bio = bio;
        this.profileImage = profileImage;
        this.id = id;
        this.rating = rating;
    }

    public ProfileDTO(Profile profile) {
        this.displayName = profile.getDisplayName();
        this.contact = profile.getContact();
        this.paymentType = profile.getPaymentType();
        this.bio = profile.getBio();
        this.profileImage = profile.getProfileImage();
        this.id = profile.getUser().getId().toString();
    }

    public String getDisplayName() {
        return displayName;
    }

    public void setDisplayName(String displayName) {
        this.displayName = displayName;
    }

    public String getContact() {
        return contact;
    }

    public void setContact(String contact) {
        this.contact = contact;
    }

    public String getPaymentType() {
        return paymentType;
    }

    public void setPaymentType(String paymentType) {
        this.paymentType = paymentType;
    }

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
    }

    public byte[] getProfileImage() {
        return profileImage;
    }

    public void setProfileImage(byte[] profileImage) {
        this.profileImage = profileImage;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }
}
