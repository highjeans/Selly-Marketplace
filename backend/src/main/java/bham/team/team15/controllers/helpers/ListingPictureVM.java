package bham.team.team15.controllers.helpers;

public class ListingPictureVM {

    private byte[] picture;
    private Integer position;

    public ListingPictureVM(byte[] picture, Integer position) {
        this.picture = picture;
        this.position = position;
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
}
