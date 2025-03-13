package bham.team.team15.controllers.helpers;

import java.io.Serializable;

public class EditMessageVM implements Serializable {
    private String message;

    public EditMessageVM(String message) {
        this.message = message;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
