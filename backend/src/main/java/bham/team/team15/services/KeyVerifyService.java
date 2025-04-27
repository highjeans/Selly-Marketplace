package bham.team.team15.services;

import bham.team.team15.entities.User;
import bham.team.team15.repositories.UserRepository;
import org.springframework.data.util.Pair;
import org.springframework.stereotype.Service;

import javax.crypto.*;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.security.*;
import java.security.interfaces.ECPublicKey;
import java.security.spec.ECGenParameterSpec;
import java.security.spec.InvalidKeySpecException;
import java.security.spec.X509EncodedKeySpec;
import java.util.Arrays;
import java.util.Base64;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class KeyVerifyService {
    private final UserRepository userRepository;
    private final ConcurrentHashMap<UUID, String> map = new ConcurrentHashMap<>();

    public KeyVerifyService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public String getPublicKey(String id) {
        return userRepository.findById(UUID.fromString(id)).map(User::getPublicKey).orElse(null);
    }

    public byte[] generateChallenge(String publicKey, String id) throws NoSuchAlgorithmException, InvalidKeySpecException, InvalidKeyException, NoSuchPaddingException, IllegalBlockSizeException, BadPaddingException, InvalidAlgorithmParameterException {
        KeyPair keyPair = generateKeyPair();
        String challenge = generateRandomString(32);
        System.out.println("Challenge: " + challenge);
        PublicKey clientPublicKey = KeyFactory.getInstance("EC").generatePublic(new X509EncodedKeySpec(Base64.getDecoder().decode(publicKey)));

        // Compute shared secret
        KeyAgreement keyAgreement = KeyAgreement.getInstance("ECDH");
        keyAgreement.init(keyPair.getPrivate());
        keyAgreement.doPhase(clientPublicKey, true);
        byte[] sharedSecret = keyAgreement.generateSecret();
        SecretKey secretKey = new SecretKeySpec(sharedSecret, "AES");

        // Encrypt the challenge with the shared secret
        Cipher cipher = Cipher.getInstance("AES/CBC/PKCS5Padding");
        SecureRandom secureRandom = new SecureRandom();
        byte[] iv = new byte[16];
        secureRandom.nextBytes(iv);
        cipher.init(Cipher.ENCRYPT_MODE, secretKey, new IvParameterSpec(iv));
        byte[] encryptedChallenge = cipher.doFinal(challenge.getBytes());

        // Store the public key and encrypted challenge in the map
        map.put(UUID.fromString(id), challenge);
        byte[] publicKeyBytes = keyPair.getPublic().getEncoded();
        byte[] result = new byte[encryptedChallenge.length + iv.length + publicKeyBytes.length + 4];
        System.arraycopy(ByteBuffer.allocate(4).putInt(publicKeyBytes.length).array(), 0, result, 0, 4);
        System.arraycopy(publicKeyBytes, 0, result, 4, publicKeyBytes.length);
        System.arraycopy(iv, 0, result, publicKeyBytes.length + 4, iv.length);
        System.arraycopy(encryptedChallenge, 0, result, publicKeyBytes.length + iv.length + 4, encryptedChallenge.length);
        return result;
    }

    private String generateRandomString(int i) {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_=+!@#$%^&*()[]{};':,.<>?";
        SecureRandom secureRandom = new SecureRandom();
        StringBuilder sb = new StringBuilder(i);
        for (int j = 0; j < i; j++) {
            sb.append(chars.charAt(secureRandom.nextInt(chars.length())));
        }
        return sb.toString();
    }

    private KeyPair generateKeyPair() throws NoSuchAlgorithmException, InvalidAlgorithmParameterException {
        KeyPairGenerator keyPairGenerator = KeyPairGenerator.getInstance("EC");
        keyPairGenerator.initialize(new ECGenParameterSpec("secp256r1"));
        return keyPairGenerator.generateKeyPair();
    }

    public boolean verifyChallenge(String clientMessage, String id) {
        System.out.println("Client message: " + clientMessage + " and Server message: " + map.get(UUID.fromString(id)));
        return map.get(UUID.fromString(id)) != null && map.get(UUID.fromString(id)).equals(clientMessage);
    }

    public void removeChallenge(String id) {
        map.remove(UUID.fromString(id));
    }
}
