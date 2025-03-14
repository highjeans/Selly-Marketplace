package bham.team.team15.controllers.helpers;

import org.hibernate.validator.constraints.UUID;

import bham.team.team15.entities.Review;
import jakarta.annotation.Nonnull;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public class ReviewVM {
    @Nonnull
    @UUID
    private String reviewee;

    @Nonnull
    @UUID
    private String reviewer;

    @Min(1)
    @Max(5)
    private Integer starRating;

    private String reviewText;

    public ReviewVM() {
    }

    public String getReviewee() {
        return reviewee;
    }

    public void setReviewee(String reviewee) {
        this.reviewee = reviewee;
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
}
