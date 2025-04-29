package bham.team.team15.repositories;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.Offer;

import bham.team.team15.entities.User;
import bham.team.team15.utils.PaymentMethod;
import jakarta.transaction.Transactional;
import jakarta.validation.constraints.Positive;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import bham.team.team15.entities.Offer.OfferState;

@Repository
public interface OfferRepository extends JpaRepository<Offer, UUID> {
    Page<Offer> findByListing(Listing listing, Pageable pageable);

    Optional<Offer> getOfferByOfferId(UUID offerId);

    List<Offer> getAllByUser(User user);

    List<Offer> getAllByListing(Listing listing);

    List<Offer> getAllByListing_User(User listingUser);

    List<Offer> getAllByListing_PublicId(String listingPublicId);

    List<Offer> getAllByListing_UserOrderByMadeAtDesc(User user);

    List<Offer> getOfferByUserAndMadeAtAfter(User user, Date madeAtAfter);

    long countOfferByUserAndMadeAtAfter(User user, Date madeAtAfter);

    List<Offer> listing(Listing listing);

    @Modifying
    @Transactional
    @Query("""
                    UPDATE Offer o
                    SET o.state = 'DECLINED'
                    WHERE o.listing = :listing AND o.state = 'PENDING'
            """)
    void declineAllOffersByListing(Listing listing);

    Page<Offer> getAllByUserAndStateOrderByMadeAtDesc(User user, Offer.OfferState state, Pageable pageable);

    Page<Offer> getAllByListing_UserAndStateOrderByMadeAtDesc(User user, Offer.OfferState state, Pageable pageable);

    long countOfferByUserAndState(User user, OfferState state);

    long countOfferByListing_UserAndState(User listing_User, OfferState state);

    long countOfferByUserAndListingAndMadeAtAfter(User user, Listing listing, Date madeAt);

    long countOfferByUserAndListingAndPriceAndState(User user, Listing listing, double price, OfferState state);

    List<Offer> getOffersByListingAndState(Listing listing, OfferState state);

    List<Offer> getOffersByListingAndStateAndUserNot(Listing listing, OfferState state, User user);

    long countOfferByUserAndListingAndPriceAndStateAndPaymentMethod(User user, Listing listing, @Positive double price, OfferState state, PaymentMethod paymentMethod);
}
