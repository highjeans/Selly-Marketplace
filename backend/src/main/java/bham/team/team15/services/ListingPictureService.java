package bham.team.team15.services;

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
    public ListingPicture createListingPicture(MultipartFile imgFile, int position) {
        try {
            byte[] imgData = imgFile.getBytes();
            ListingPicture newListingPicture = new ListingPicture(imgData, position);
            return listingPictureRepository.save(newListingPicture);
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }

    @Transactional
    public Optional<ListingPicture> getById(Long id) {
        return listingPictureRepository.findById(id);
    }

    @Transactional
    public List<ListingPicture> getAll() {
        return listingPictureRepository.findAll();
    }

    @Transactional
    public boolean delete(long id) {
        boolean exists = listingPictureRepository.existsById(id);
        if (exists) {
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
