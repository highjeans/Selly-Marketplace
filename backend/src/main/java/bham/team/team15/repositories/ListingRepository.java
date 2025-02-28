package bham.team.team15.repositories;

import bham.team.team15.entities.Listing;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ListingRepository extends CrudRepository<Listing, UUID> {
    Optional<Listing> findByPublicId(String publicId);
}
