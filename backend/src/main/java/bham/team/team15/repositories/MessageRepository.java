package bham.team.team15.repositories;

import bham.team.team15.dtos.MessageDTO;
import bham.team.team15.entities.Message;
import bham.team.team15.entities.User;
import jakarta.validation.constraints.NotNull;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface MessageRepository extends JpaRepository<Message, UUID> {
    List<MessageDTO> findByReceiverAndSenderOrderByTimestampDesc(@NotNull User receiver, @NotNull User sender);
    @Query("""
        SELECT m FROM Message m
        WHERE m.timestamp IN (
            SELECT MAX(m2.timestamp) FROM Message m2
            WHERE m2.receiver = :user OR m2.sender = :user
            GROUP BY m2.sender, m2.receiver
        )
        ORDER BY m.timestamp DESC
        """)
    List<Message> findLatestMessagePerSenderByReceiver(@NotNull @Param("user") User user);
}
