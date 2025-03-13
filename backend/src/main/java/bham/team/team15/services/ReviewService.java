package bham.team.team15.services;

import bham.team.team15.entities.Review;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.ReviewRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.stream.Collectors;


import java.util.List;
import java.util.UUID;
import java.util.Optional;
import java.util.ArrayList;

@Service
@Transactional
public class ReviewService {

    private final ReviewRepository reviewRepository;

    @Autowired
    public ReviewService(ReviewRepository reviewRepository) {
        this.reviewRepository = reviewRepository;
    }

    public Review createReview(UUID reviewId, Integer starRating, String reviewText, User reviewee, User reviewer) {
        Review review = new Review(reviewId, starRating, reviewText, reviewee, reviewer);
        return reviewRepository.save(review);
    }

    public Review updateReview(Review updatedReview) {
        Optional<Review> existingReview = reviewRepository.findById(updatedReview.getReviewId());

        if (existingReview.isPresent()){
            Review reviewToUpdate = existingReview.get();
            reviewToUpdate.setReviewText(updatedReview.getReviewText());
            reviewToUpdate.setStarRating(updatedReview.getStarRating());

            reviewRepository.save(reviewToUpdate);
            return reviewToUpdate;
        }
        return null;
    }

    public Review saveReview(Review review) {
        return reviewRepository.save(review);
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

    public List<Review> getReviewsByReviewee(User reviewee) {
        return reviewRepository.findByReviewee(reviewee);
    }

    public List<Review> getReviewsByReviewer(User reviewer) {
        return reviewRepository.findByReviewer(reviewer);
    }


}
