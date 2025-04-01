package bham.team.team15.services;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.User;
import bham.team.team15.repositories.ListingRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;

@Service
public class WatchlistService {
    private final ListingRepository listingRepository;
    public WatchlistService(ListingRepository listingRepository) {
        this.listingRepository = listingRepository;
    }

    public Page<Listing> watchedBy(@NonNull User watchedBy, Pageable paging) {
        return this.listingRepository.findByWatchedBy(watchedBy,paging);
    }
}
