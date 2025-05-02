package bham.team.team15.transfer.vms.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;

public class ResetPasswordVM {
    @NotNull
    @Email
    private String email;

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

}
