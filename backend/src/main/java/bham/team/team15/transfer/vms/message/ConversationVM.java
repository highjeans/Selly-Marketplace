package bham.team.team15.transfer.vms.message;

import jakarta.validation.constraints.NotNull;
import org.hibernate.validator.constraints.UUID;

public class ConversationVM extends EditMessageVM {
    @NotNull
    @UUID
    private String id;

    public ConversationVM(String id, String message) {
        super(message);
        this.id = id;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

}
