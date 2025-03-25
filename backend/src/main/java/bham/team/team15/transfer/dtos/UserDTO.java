package bham.team.team15.transfer.dtos;

import bham.team.team15.entities.Authorities;
import bham.team.team15.entities.User;

import java.io.Serializable;
import java.util.Set;
import java.util.UUID;

public class UserDTO implements Serializable {
    private UUID id;
    private String email;
    private boolean activated;
    private Set<Authorities> role;

    public UserDTO(User user) {
        id = user.getId();
        email = user.getEmail();
        activated = user.isActivated();
        role = user.getRoles();
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public boolean isActivated() {
        return activated;
    }

    public void setActivated(boolean activated) {
        this.activated = activated;
    }

    public Set<Authorities> getRole() {
        return role;
    }

    public void setRole(Set<Authorities> role) {
        this.role = role;
    }
}
