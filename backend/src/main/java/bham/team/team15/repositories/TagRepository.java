package bham.team.team15.repositories;

import bham.team.team15.entities.Tag;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.ListIterator;

@Repository
public interface TagRepository extends JpaRepository<Tag, String> {
  ListIterator<Tag> deleteTagsByPopularityLessThan(@NonNull Long popularityIsLessThan);
  boolean existsByTagName(@NonNull String tagName);

  @Transactional
  @Modifying
  @Query("update Tag t set t.popularity = ?1 where upper(t.tagName) = upper(?2)")
  void updatePopularityByTagNameIgnoreCase(@NonNull Long popularity, @NonNull String tagName);

}