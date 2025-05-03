package bham.team.team15.transfer.vms.message;

import jakarta.validation.constraints.NotNull;
import org.hibernate.validator.constraints.UUID;

public class ConversationVM extends EditMessageVM {
    @NotNull
    @UUID
    private String id;

    @NotNull
    private boolean encrypted;

    public ConversationVM(String id, String message, boolean encrypted) {
        super(message);
        this.id = id;
        this.encrypted = encrypted;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public boolean isEncrypted() {
        return encrypted;
    }

    public void setEncrypted(boolean encrypted) {
        this.encrypted = encrypted;
    }
}
