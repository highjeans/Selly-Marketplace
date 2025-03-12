package bham.team.team15.services;

import bham.team.team15.entities.Listing;
import bham.team.team15.entities.ListingPicture;
import bham.team.team15.repositories.ListingPictureRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

@Service
public class ListingPictureService {

    private final ListingPictureRepository listingPictureRepository;

    public ListingPictureService(ListingPictureRepository listingPictureRepository) {
        this.listingPictureRepository = listingPictureRepository;
    }

    @Transactional
    public ListingPicture createListingPicture(ListingPicture listingPicture) {
        return listingPictureRepository.save(listingPicture);
    }

    @Transactional
    public Optional<ListingPicture> getById(Long id) {
        return listingPictureRepository.findById(id);
    }

    public List<ListingPicture> getAll() {
        return (List<ListingPicture>) listingPictureRepository.findAll();
    }

    @Transactional
    public boolean delete(Long id) {
        Optional<ListingPicture> listingPicture = listingPictureRepository.findById(id);
        if (listingPicture.isPresent()) {
            Listing listing = listingPicture.get().getListing();
            listing.getListingPictures().remove(listingPicture.get());
            listingPictureRepository.deleteById(id);
            return true;
        } else {
            return false;
        }
    }

    @Transactional
    public ListingPicture updateListingPicture(ListingPicture picture) {
        return listingPictureRepository.save(picture);
    }
}
