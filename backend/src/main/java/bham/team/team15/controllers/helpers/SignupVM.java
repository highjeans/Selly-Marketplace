package bham.team.team15.controllers.helpers;

import jakarta.validation.constraints.NotNull;

public class SignupVM extends LoginVM {

    @NotNull
    private String fullName;

    @NotNull
    private String secret;

    public String getFullName() {
        return fullName;
    }

    public String getSecret() {
        return secret;
    }

    public void setFullName(String fullName, String secret) {
        this.fullName = fullName;
        this.secret = secret;
    }
}
