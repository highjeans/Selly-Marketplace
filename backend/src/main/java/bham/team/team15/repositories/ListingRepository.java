package bham.team.team15.repositories;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

@Repository
@Transactional
public interface ListingRepository extends CrudRepository<Listing, UUID> {
    Optional<Listing> findByPublicId(String publicId);

    @Modifying
    @Query("DELETE FROM Listing l WHERE l.id = :id")
    void deleteByIdForReal(UUID id);

    // Search for listings:
    Page<Listing> findByTitleContainingIgnoreCaseAndIsSoldFalse(@NonNull String title, Pageable pageable);
    Page<Listing> findByDescriptionContainingIgnoreCaseAndIsSoldFalse(@NonNull  String description_query, Pageable pageable);
    Page<Listing> findByTags_NameContainsAndIsSoldFalse(@NonNull String name, Pageable pageable);

    // Find all listings
    Page<Listing> findByIsSoldFalse(Pageable pageable);

    @SuppressWarnings("SpringDataRepositoryMethodParametersInspection")
    Page<Listing> findByWatchedByAndIsSoldFalse(@NonNull User watchedBy, Pageable pageable);
}
