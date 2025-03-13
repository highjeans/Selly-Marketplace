package bham.team.team15.repositories;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.Offer;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OfferRepository extends JpaRepository<Offer, Long> {
    Page<Offer> findByListing(Listing listing, Pageable pageable);

}