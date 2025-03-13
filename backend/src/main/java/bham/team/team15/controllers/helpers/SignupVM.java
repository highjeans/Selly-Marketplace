package bham.team.team15.controllers.helpers;

import jakarta.validation.constraints.NotNull;

public class SignupVM extends LoginVM {
    @NotNull
    private String fullName;

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }
}
