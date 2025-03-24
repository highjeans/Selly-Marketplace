package bham.team.team15.controllers;

import bham.team.team15.controllers.helpers.ReviewVM;
import bham.team.team15.dtos.ReviewDTO;
import bham.team.team15.entities.Review;
import bham.team.team15.entities.User;
import bham.team.team15.services.ReviewService;
import bham.team.team15.services.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/reviews")
public class ReviewController {

    private final ReviewService reviewService;
    private final UserService userService;

    public ReviewController(ReviewService reviewService, UserService userService) {
        this.reviewService = reviewService;
        this.userService = userService;
    }

    @PostMapping
    public ResponseEntity<Review> createReview(@RequestBody ReviewVM review) {
        Review createdReview = reviewService.saveReview(review);
        return new ResponseEntity<>(createdReview, HttpStatus.CREATED);
    }

    @PutMapping("/{reviewId}")
    public ResponseEntity<Review> updateReview(@PathVariable("reviewId") UUID reviewId,
                                               @RequestBody Review reviewUpdates) {
        try {
            reviewUpdates.setReviewId(reviewId);
            Review updatedReview = reviewService.updateReview(reviewUpdates);
            return new ResponseEntity<>(updatedReview, HttpStatus.OK);
        } catch (RuntimeException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @GetMapping("/{revieweeId}/average-rating")
    public ResponseEntity<Map<String, Object>> getAverageRating(@PathVariable UUID revieweeId) {
        Optional<User> userOptional = userService.findById(revieweeId);
        if (!userOptional.isPresent()) {
            return ResponseEntity.notFound().build();
        }
        User reviewee = userOptional.get();
        Double averageRating = reviewService.getAverageRating(reviewee);
        Map<String, Object> response = new HashMap<>();
        response.put("revieweeId", revieweeId);
        response.put("averageRating", averageRating != null ? averageRating : 0);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{reviewId}")
    public ResponseEntity<Review> getById(@PathVariable UUID reviewId) {
        Optional<Review> review = reviewService.findById(reviewId);
        return review.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
            .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    @DeleteMapping("/{reviewId}")
    public ResponseEntity<Void> deleteReview(@PathVariable("reviewId") UUID reviewId) {
        reviewService.deleteReview(reviewId);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }

    @GetMapping("/reviewee/{id}")
    public ResponseEntity<List<ReviewDTO>> getReviewsByReviewee(@PathVariable("id") UUID id) {
        User reviewee = userService.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));
        List<ReviewDTO> reviews = reviewService.getReviewsByReviewee(reviewee)
            .stream()
            .map(ReviewDTO::new)
            .toList();
        return new ResponseEntity<>(reviews, HttpStatus.OK);
    }

    @GetMapping("/reviews/count/{revieweeId}")
    public long getReviewCount(@PathVariable UUID revieweeId) {
        User reviewee = userService.findById(revieweeId)
            .orElseThrow(() -> new RuntimeException("user not found"));

        long reviewCount = reviewService.getReviewCountForReviewee(reviewee);
        return reviewCount;
    }

    @GetMapping("/reviewer/{id}")
    public ResponseEntity<List<Review>> getReviewsByReviewer(@PathVariable("id") UUID id) {
        User reviewer = userService.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));
        List<Review> reviews = reviewService.getReviewsByReviewer(reviewer);
        return new ResponseEntity<>(reviews, HttpStatus.OK);
    }

    @GetMapping
    public ResponseEntity<List<Review>> getAllReviews() {
        List<Review> reviews = reviewService.findAllReviews();
        return new ResponseEntity<>(reviews, HttpStatus.OK);
    }
}
