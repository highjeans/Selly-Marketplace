package bham.team.team15.entities;

import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.time.LocalDateTime;
import java.util.UUID;
import java.io.Serializable;
import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(name = "reviews")
public class Review implements Serializable{

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID reviewId;

    @Lob
    @Column(columnDefinition = "TEXT")
    private String reviewText;

    @Min(1)
    @Max(5)
    private Integer starRating;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @ManyToOne
    @JoinColumn(name = "reviewee_id", nullable = false)
    private User reviewee;

    @ManyToOne
    @JoinColumn(name = "reviewer_id", referencedColumnName = "id", nullable = false)
    private User reviewer;

    public Review() {}

    public Review(Integer starRating, String reviewText, User reviewee, User reviewer) {
        this.starRating = starRating;
        this.reviewText = reviewText;
        this.reviewee = reviewee;
        this.reviewer = reviewer;
    }

    public UUID getReviewId() {return reviewId; }
    public void setReviewId(UUID reviewId) {this.reviewId = reviewId;}

    public String getReviewText() {return reviewText;}
    public void setReviewText(String reviewText) {this.reviewText = reviewText;}

    public Integer getStarRating() {return starRating;}
    public void setStarRating(Integer starRating) {this.starRating = starRating;}

    public LocalDateTime getCreatedAt() {return createdAt;}
    public void setCreatedAt(LocalDateTime createdAt) {this.createdAt = createdAt;}

    public User getReviewee() {return reviewee;}
    public void setReviewee(User reviewee) {this.reviewee = reviewee;}

    public User getReviewer() {return reviewer;}
    public void setReviewer(User reviewer) {this.reviewer = reviewer;}

    public String toString() {
        return "Review{" +
                "id=" + reviewId +
                ", starRating='" + starRating + '\'' +
                ", reviewerText='" + reviewText + '\'' +
                '}';
    }
}
