package bham.team.team15.controllers.helpers;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;

public class ConversationVM {
    @NotNull
    @Email
    private String email;

    @NotNull
    private String message;

    public ConversationVM(String email, String message) {
        this.email = email;
        this.message = message;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
