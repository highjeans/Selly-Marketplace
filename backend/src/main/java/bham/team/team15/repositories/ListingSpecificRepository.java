package bham.team.team15.repositories;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.ListingSpecific;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.CrudRepository;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

@Repository
@Transactional
public interface ListingSpecificRepository extends CrudRepository<ListingSpecific, UUID> {
}
