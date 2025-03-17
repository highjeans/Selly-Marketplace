package bham.team.team15.repositories;

import bham.team.team15.entities.Review;
import bham.team.team15.entities.User;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;
import java.util.Optional;


@Repository
public interface ReviewRepository extends CrudRepository<Review, UUID> {
    List<Review> findByReviewee(User reviewee);
    List<Review> findByReviewer(User reviewer);
    
}
