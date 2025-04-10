package bham.team.team15.controllers;

import bham.team.team15.services.KeyVerifyService;
import org.springframework.data.util.Pair;
import org.springframework.web.socket.*;

import java.io.IOException;
import java.nio.ByteBuffer;
import java.util.Base64;

public class CryptoController implements WebSocketHandler {

    private final KeyVerifyService keyVerifyService;

    public CryptoController(KeyVerifyService keyVerifyService) {
        this.keyVerifyService = keyVerifyService;
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws IOException {
        String id = (String) session.getAttributes().get("id");
        if (id == null) {
            session.close(CloseStatus.BAD_DATA);
            return;
        }
        String publicKey = keyVerifyService.getPublicKey(id);
        if (publicKey == null) {
            session.close(CloseStatus.NOT_ACCEPTABLE);
            return;
        }
        try {
            Pair<byte[], byte[]> data = keyVerifyService.generateChallenge(publicKey, id);
            byte[] encryptedMessage = data.getFirst();
            byte[] publicKeyString = data.getSecond();
            byte[] message = new byte[encryptedMessage.length + publicKeyString.length + 4];
            System.arraycopy(ByteBuffer.allocate(4).putInt(publicKeyString.length).array(), 0, message, 0, 4);
            System.arraycopy(publicKeyString, 0, message, 4, publicKeyString.length);
            System.arraycopy(encryptedMessage, 0, message, publicKeyString.length, encryptedMessage.length);
            System.out.println("Encrypted message with IV: " + Base64.getEncoder().encodeToString(encryptedMessage));
//            session.sendMessage(new TextMessage(Base64.getEncoder().encode(message)));
            session.sendMessage(new TextMessage(Base64.getEncoder().encodeToString(publicKeyString)));
        } catch (Exception e) {
            e.printStackTrace();
            session.close(CloseStatus.SERVER_ERROR);
        }
    }

    @Override
    public void handleMessage(WebSocketSession session, WebSocketMessage<?> message) throws Exception {
        if (message instanceof TextMessage binaryMessage) {
            String clientMessage = binaryMessage.getPayload();
            String id = (String) session.getAttributes().get("id");
            if (id == null) {
                session.close(CloseStatus.BAD_DATA);
                return;
            }
            session.close(keyVerifyService.verifyChallenge(clientMessage, id) ? CloseStatus.NORMAL : CloseStatus.NOT_ACCEPTABLE);
        } else {
            session.close(CloseStatus.NOT_ACCEPTABLE);
        }
    }

    @Override
    public void handleTransportError(WebSocketSession session, Throwable exception) throws Exception {
        session.close(CloseStatus.SERVER_ERROR);
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus closeStatus) {
        String id = (String) session.getAttributes().get("id");
        if (id != null) {
            keyVerifyService.removeChallenge(id);
        }
    }

    @Override
    public boolean supportsPartialMessages() {
        return false;
    }
}
