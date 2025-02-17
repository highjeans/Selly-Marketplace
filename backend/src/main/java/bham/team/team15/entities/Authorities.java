package bham.team.team15.entities;

import jakarta.persistence.*;

@Entity
@Table(name = "authorities")
public class Authorities {
    @Id
    private String name;

    public String getName() {
        return name;
    }
}
