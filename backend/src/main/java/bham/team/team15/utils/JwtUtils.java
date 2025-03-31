package bham.team.team15.utils;

import bham.team.team15.entities.User;
import bham.team.team15.repositories.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.Jwt;

import java.util.Optional;

public class JwtUtils {

    public static final MacAlgorithm JWT_ALGORITHM = MacAlgorithm.HS256;

    public static Optional<User> getUser(UserRepository userRepository, Authentication authentication) {
        return Optional.ofNullable(authentication)
                .map(auth -> (Jwt) auth.getPrincipal())
                .map(Jwt::getSubject)
                .flatMap(userRepository::findByEmail);
    }

}
