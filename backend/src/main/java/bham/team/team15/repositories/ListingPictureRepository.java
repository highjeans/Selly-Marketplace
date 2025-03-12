package bham.team.team15.repositories;

import bham.team.team15.entities.ListingPicture;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ListingPictureRepository extends CrudRepository<ListingPicture, Long> {
}
