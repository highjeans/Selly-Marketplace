package bham.team.team15.transfer.vms.message;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;

public class MessageVM extends EditMessageVM {
    @Email
    @NotNull
    private String email;

    public MessageVM(String email, String message) {
        super(message);
        this.email = email;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }
}
