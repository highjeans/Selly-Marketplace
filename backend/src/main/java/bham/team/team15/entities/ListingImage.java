package bham.team.team15.entities;

import jakarta.persistence.*;

@Entity
public class ListingImage {

    @Id
    @GeneratedValue
    private long id;

    @Lob
    @Column(nullable = false)
    private byte[] image;

    public ListingImage() {}

    public ListingImage(byte[] image) {
        this.image = image;
    }

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public byte[] getImage() {
        return image;
    }

    public void setImage(byte[] image) {
        this.image = image;
    }
}

