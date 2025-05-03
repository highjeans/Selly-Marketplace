package bham.team.team15.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.io.Serializable;
import java.util.UUID;

@Entity
@Table(name = "profiles")
public class Profile implements Serializable {

    @Id
    @GeneratedValue
    private UUID id;  // user_id

    @OneToOne
    @JsonIgnore
    private User user;

    private String displayName;
    private String contact;
    private String paymentType;
    private String bio;

    @Lob
    @Column(name = "profile_image")
    private byte[] profileImage;

    private String imageType;

    public Profile() {}

    public Profile(User user, String displayName, String contact, String paymentType, String bio, byte[] profileImage, String imageType) {
        this.user = user;
        this.displayName = displayName;
        this.contact = contact;
        this.paymentType = paymentType;
        this.bio = bio;
        this.profileImage = profileImage;
        this.imageType = imageType;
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

    public UUID getId() {
        return id;
    }

    public User getUser() {
        return user;
    }
    public void setUser(User user) {
        this.user = user;
    }

    public byte[] getProfileImage() {
        return profileImage;
    }
    public void setProfileImage(byte[] profileImage) {
        this.profileImage = profileImage;
    }

    public String getImageType() {
        return imageType;
    }
    public void setImageType(String imageType) {
        this.imageType = imageType;
    }
}
