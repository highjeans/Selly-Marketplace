package bham.team.team15.repositories;

import bham.team.team15.entities.Message;
import bham.team.team15.entities.User;
import bham.team.team15.transfer.dtos.MessageListDTO;
import jakarta.validation.constraints.NotNull;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface MessageRepository extends JpaRepository<Message, UUID> {
    @Query("""
        SELECT m FROM Message m
        WHERE m.sender = :sender AND m.receiver = :receiver OR m.sender = :receiver AND m.receiver = :sender
        ORDER BY m.timestamp DESC
    """)
    List<Message> getConversation(@NotNull User receiver, @NotNull User sender);
    @Query("""
        SELECT m FROM Message m
        WHERE m.timestamp IN (
            SELECT MAX(m2.timestamp) FROM Message m2
            WHERE m2.receiver = :user OR m2.sender = :user
            GROUP BY m2.sender, m2.receiver
        )
        ORDER BY m.timestamp DESC
        """)
    List<MessageListDTO> findLatestMessagePerSenderByReceiver(@NotNull @Param("user") User user);
    int countAllByReceiverAndIsReadFalse(User receiver);
}
