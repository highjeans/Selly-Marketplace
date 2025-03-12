package bham.team.team15.repositories;

import bham.team.team15.entities.ListingPicture;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
@Transactional
public interface ListingPictureRepository extends JpaRepository<ListingPicture, Long> {
}
