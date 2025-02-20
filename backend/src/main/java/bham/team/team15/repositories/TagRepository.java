package bham.team.team15.repositories;

import bham.team.team15.entities.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TagRepository extends JpaRepository<Tag, Tag.TagName> {
    Page<Tag> findByTagNameStartsWithOrderByPopularityDesc(@Valid Tag.TagName tag, Pageable pageable);
}