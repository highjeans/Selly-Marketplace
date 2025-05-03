package bham.team.team15.transfer.dtos;

import bham.team.team15.entities.Review;

import java.io.Serializable;
import java.util.UUID;

public class ReviewDTO implements Serializable {
    private Integer starRating;
    private String reviewText;
    private String reviewer;
    private UUID reviewId;
    private UUID reviewerId;

    public ReviewDTO() {
    }

    public ReviewDTO(Review review) {
        this.starRating = review.getStarRating();
        this.reviewText = review.getReviewText();
        this.reviewId = review.getReviewId();
        this.reviewerId = review.getReviewer().getId();
        this.reviewer = review.getReviewer().getFullName().toString();
    }

    public String getReviewer() {
        return reviewer;
    }

    public void setReviewer(String reviewer) {
        this.reviewer = reviewer;
    }

    public Integer getStarRating() {
        return starRating;
    }

    public void setStarRating(Integer starRating) {
        this.starRating = starRating;
    }

    public String getReviewText() {
        return reviewText;
    }

    public void setReviewText(String reviewText) {
        this.reviewText = reviewText;
    }

    public UUID getReviewId() {
        return reviewId;
    }

    public void setReviewId(UUID reviewId) {
        this.reviewId = reviewId;
    }

    public UUID getReviewerId() { return reviewerId; }

    public void setReviewerId(UUID reviewerId) { this.reviewerId = reviewerId; }
}
