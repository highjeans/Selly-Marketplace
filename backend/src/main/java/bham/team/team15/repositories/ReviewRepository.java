package bham.team.team15.repositories;

import bham.team.team15.entities.Review;
import bham.team.team15.entities.User;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ReviewRepository extends CrudRepository<Review, UUID> {

    List<Review> findByReviewee(User reviewee);
    List<Review> findByReviewer(User reviewer);

    @Query("SELECT AVG(r.starRating) FROM Review r WHERE r.reviewee = :reviewee")
    Double findAverageRatingByReviewee(@Param("reviewee") User reviewee);

    long countByReviewee(User reviewee);
}

