package bham.team.team15.repositories;

import bham.team.team15.entities.Authorities;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AuthoritiesRepository extends CrudRepository<Authorities, Long> {
    Optional<Authorities> findByName(String name);
}
