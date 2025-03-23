package bham.team.team15.services;

import bham.team.team15.controllers.helpers.ReviewVM;
import bham.team.team15.entities.Review;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.ReviewRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.Optional;
import java.util.ArrayList;

@Service
@Transactional
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserService userService;


    public ReviewService(ReviewRepository reviewRepository, UserService userService) {
        this.reviewRepository = reviewRepository;
        this.userService = userService;
    }

    public Review updateReview(Review updatedReview) {
        Optional<Review> existingReview = reviewRepository.findById(updatedReview.getReviewId());

        if (existingReview.isPresent()) {
            Review reviewToUpdate = existingReview.get();
            reviewToUpdate.setReviewText(updatedReview.getReviewText());
            reviewToUpdate.setStarRating(updatedReview.getStarRating());

            reviewRepository.save(reviewToUpdate);
            return reviewToUpdate;
        }
        return null;
    }

    public Review saveReview(ReviewVM review) {
        // Fetch relevant users from DB:
        final var reviewee = this.userService.findById(UUID.fromString(review.getReviewee())).orElseThrow();
        final var reviwer = this.userService.findById(UUID.fromString(review.getReviewer())).orElseThrow();
        return reviewRepository.save(new Review(review.getStarRating(), review.getReviewText(), reviewee, reviwer));
    }

    public Optional<Review> findById(UUID reviewId) {
        return reviewRepository.findById(reviewId);
    }

    public void deleteReview(UUID reviewId) {
        reviewRepository.deleteById(reviewId);
    }

    public List<Review> findAllReviews() {
        Iterable<Review> iterable = reviewRepository.findAll();
        List<Review> reviews = new ArrayList<>();
        iterable.forEach(reviews::add);
        return reviews;
    }

    public long getReviewCountForReviewee(User reviewee) {
        return reviewRepository.countByReviewee(reviewee);
    }

    public Double getAverageRating(User reviewee) {
        return reviewRepository.findAverageRatingByReviewee(reviewee);
    }

    public List<Review> getReviewsByReviewee(User reviewee) {
        return reviewRepository.findByReviewee(reviewee);
    }

    public List<Review> getReviewsByReviewer(User reviewer) {
        return reviewRepository.findByReviewer(reviewer);
    }

}
