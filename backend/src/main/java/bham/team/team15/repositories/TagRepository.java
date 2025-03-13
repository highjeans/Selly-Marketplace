package bham.team.team15.repositories;

import bham.team.team15.entities.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Repository;

@Repository
public interface TagRepository extends JpaRepository<Tag, @Tag.TagName String> {
    Page<Tag> findByNameStartsWithOrderByPopularityDesc(@NonNull String name, Pageable pageable);
    default void clear() {
        this.findAll().forEach(tag -> {
            final var listings = tag.getListings();
            if (listings == null) return;
            listings.forEach(listing -> listing.getTags().remove(tag));

            this.delete(tag);
        });
    }
}
