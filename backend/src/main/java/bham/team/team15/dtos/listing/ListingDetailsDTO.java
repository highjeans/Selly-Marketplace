package bham.team.team15.dtos.listing;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.Profile;
import bham.team.team15.entities.User;

import java.util.UUID;

public class ListingDetailsDTO extends ListingDTO {

    private String publicId;
    private UUID authorId;
    private String authorName;
    private byte[] authorAvatar;

    public ListingDetailsDTO() {}

    public ListingDetailsDTO(Listing listing, User author) {
        super(listing);
        this.publicId = listing.getPublicId();
        this.authorId = author.getId();
        this.authorName = author.getProfile().getDisplayName();
        this.authorAvatar = author.getProfile().getProfileImage();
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
}
