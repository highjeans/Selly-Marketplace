package bham.team.team15.utils;

import org.springframework.security.oauth2.jose.jws.MacAlgorithm;

public class JwtUtils {
    public static final MacAlgorithm JWT_ALGORITHM = MacAlgorithm.HS512;
}
