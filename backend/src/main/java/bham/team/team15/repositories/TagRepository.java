package bham.team.team15.repositories;

import bham.team.team15.entities.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Repository;

@Repository
public interface TagRepository extends JpaRepository<Tag, String> {
    Page<Tag> findByTagNameStartsWithIgnoreCaseOrderByPopularityDesc(@NonNull String tagName, Pageable pageable);
}