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

}
