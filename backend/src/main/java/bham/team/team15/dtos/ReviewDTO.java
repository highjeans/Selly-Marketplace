package bham.team.team15.dtos;

import bham.team.team15.entities.Review;
import bham.team.team15.entities.User;

import java.io.Serializable;
import java.util.UUID;

public class ReviewDTO implements Serializable {
    private Integer starRating;
    private String reviewText;
    private User reviewer;
    private User reviewee;
    private UUID reviewId;

    public ReviewDTO() {}

    public ReviewDTO(Review review){
        this.starRating = review.getStarRating();
        this.reviewText = review.getReviewText();
        this.reviewId = review.getReviewId();
        this.reviewee = review.getReviewee();
        this.reviewer = review.getReviewer();
    }


    public Integer getStarRating() {return starRating;}
    public void setStarRating(Integer starRating) {this.starRating = starRating;}

    public String getReviewText() {return reviewText;}
    public void setReviewText(String reviewText) {this.reviewText = reviewText;}

    public User getReviewer() {return reviewer;}
    public void setReviewer(User reviewer) {this.reviewer = reviewer;}

    public User getReviewee() {return reviewee;}
    public void setReviewee(User reviewee) {this.reviewee = reviewee;}

    public UUID getReviewId() {return reviewId;}
    public void setReviewId(UUID reviewId) {this.reviewId = reviewId;}
}