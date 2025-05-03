package bham.team.team15.transfer.vms.message;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;

public class MessageVM extends EditMessageVM {
    @Email
    @NotNull
    private String email;

    @NotNull
    private boolean encrypted;

    public MessageVM(String email, String message, boolean encrypted) {
        super(message);
        this.email = email;
        this.encrypted = encrypted;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public boolean isEncrypted() {
        return encrypted;
    }

    public void setEncrypted(boolean encrypted) {
        this.encrypted = encrypted;
    }
}
