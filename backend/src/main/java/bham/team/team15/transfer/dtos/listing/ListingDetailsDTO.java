package bham.team.team15.transfer.dtos.listing;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.User;

import java.util.UUID;

public class ListingDetailsDTO extends ListingDTO {

    private String publicId;
    private UUID authorId;
    private String authorName;
    private byte[] authorAvatar;
    private double authorRating;

    public ListingDetailsDTO() {}

    public ListingDetailsDTO(Listing listing, User author, double authorRating) {
        super(listing);
        this.publicId = listing.getPublicId();
        this.authorId = author.getId();
        this.authorName = author.getProfile().getDisplayName();
        this.authorAvatar = author.getProfile().getProfileImage();
        this.authorRating = authorRating;
    }

    public String getPublicId() {
        return publicId;
    }

    public UUID getAuthorId() {
        return authorId;
    }

    public void setAuthorId(UUID authorId) {
        this.authorId = authorId;
    }

    public String getAuthorName() {
        return authorName;
    }

    public void setAuthorName(String authorName) {
        this.authorName = authorName;
    }

    public byte[] getAuthorAvatar() {
        return authorAvatar;
    }

    public void setAuthorAvatar(byte[] authorAvatar) {
        this.authorAvatar = authorAvatar;
    }

    public double getAuthorRating() {
        return authorRating;
    }

    public void setAuthorRating(double authorRating) {
        this.authorRating = authorRating;
    }
}
