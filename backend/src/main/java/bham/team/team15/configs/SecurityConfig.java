package bham.team.team15.configs;

import static org.springframework.security.config.Customizer.withDefaults;

import bham.team.team15.services.SecurityMetersService;
import bham.team.team15.utils.JwtUtils;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import com.nimbusds.jose.util.Base64;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.convert.converter.Converter;
import org.springframework.core.env.Environment;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.annotation.web.configurers.HeadersConfigurer.FrameOptionsConfig;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.oauth2.server.resource.web.BearerTokenAuthenticationEntryPoint;
import org.springframework.security.oauth2.server.resource.web.access.BearerTokenAccessDeniedHandler;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter;
import org.springframework.security.web.servlet.util.matcher.MvcRequestMatcher;
import org.springframework.web.servlet.handler.HandlerMappingIntrospector;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.util.Collection;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final Environment env;
    private static final Logger LOG = LoggerFactory.getLogger(SecurityConfig.class);

    public SecurityConfig(Environment env) {
        this.env = env;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, MvcRequestMatcher.Builder mvc) throws Exception {
        LOG.debug(jwtKey);
        http
                .cors(withDefaults())
                .csrf(AbstractHttpConfigurer::disable)
//                .addFilterAfter(new SpaWebFilter(), BasicAuthenticationFilter.class)
                .headers(headers ->
                                headers
                                        .frameOptions(FrameOptionsConfig::sameOrigin)
                                        .referrerPolicy(referrer -> referrer.policy(ReferrerPolicyHeaderWriter.ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN))
//                                .permissionsPolicy(permissions ->
//                                        permissions.policy(
//                                                "camera=(), fullscreen=(self), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), midi=(), payment=(), sync-xhr=()"
//                                        )
//                                )
                )
                .authorizeHttpRequests(authz ->
                                authz
                                        .requestMatchers(mvc.pattern("/users/check")).hasAuthority("ROLE_USER")
                                        .requestMatchers(mvc.pattern("/users/**"), mvc.pattern("/users/signup/activate")).permitAll()
                                        .requestMatchers(mvc.pattern("/profiles/me"), mvc.pattern("/api/profiles/**")).hasAuthority("ROLE_USER")
                                        .requestMatchers(mvc.pattern("/test/str")).hasAuthority("ROLE_USER")
                                        .requestMatchers(mvc.pattern("/listings/**")).hasAuthority("ROLE_USER")
                                        .requestMatchers(mvc.pattern("/error")).permitAll()
                                        .requestMatchers(mvc.pattern("/tag/**")).permitAll()
                                        .requestMatchers(mvc.pattern("/api/listing-pictures/listing/**")).permitAll()
                                        .requestMatchers(mvc.pattern("/api/listing-pictures/**")).authenticated()
                                        .requestMatchers(mvc.pattern("/messages/**")).hasAuthority("ROLE_USER")
                                        .requestMatchers(mvc.pattern("/listings/**")).hasAuthority("ROLE_USER")
                                        .requestMatchers(mvc.pattern("/ap/reviews/**")).permitAll()

                                        .requestMatchers(mvc.pattern("/listing-pictures/listing/**")).permitAll()
                                        .requestMatchers(mvc.pattern(HttpMethod.POST, "/listing-pictures/**")).hasAuthority("ROLE_USER")
                                        .requestMatchers(mvc.pattern("/listing-pictures/**")).hasAuthority("ROLE_USER")
//                                .requestMatchers(mvc.pattern("/index.html"), mvc.pattern("/assets/*.js"), mvc.pattern("/assets/*.css"), mvc.pattern("/assets/*.png"), mvc.pattern("/*.svg"), mvc.pattern("/*.ico")).permitAll() // Frontend routes if necessary
                        // Below are how requests are matched in jhipster, make sure to do something similar when adding permits
                        // You can even permit or require authentication for a route but in a specific http method, as seen a few lines later
                        // Specify which role is required using the AuthenticationRoles enum
//                                .requestMatchers(mvc.pattern("/app/**")).permitAll()
//                                .requestMatchers(mvc.pattern("/i18n/**")).permitAll()
//                                .requestMatchers(mvc.pattern("/content/**")).permitAll()
//                                .requestMatchers(mvc.pattern("/swagger-ui/**")).permitAll()
//                                .requestMatchers(mvc.pattern(HttpMethod.POST, "/api/authenticate")).permitAll()
//                                .requestMatchers(mvc.pattern(HttpMethod.GET, "/api/authenticate")).permitAll()
//                                .requestMatchers(mvc.pattern("/api/register")).permitAll()
//                                .requestMatchers(mvc.pattern("/api/activate")).permitAll()
//                                .requestMatchers(mvc.pattern("/api/account/reset-password/init")).permitAll()
//                                .requestMatchers(mvc.pattern("/api/account/reset-password/finish")).permitAll()
//                                .requestMatchers(mvc.pattern("/api/admin/**")).hasAuthority(AuthoritiesConstants.ADMIN)
//                                .requestMatchers(mvc.pattern("/api/**")).authenticated()
//                                .requestMatchers(mvc.pattern("/v3/api-docs/**")).hasAuthority(AuthoritiesConstants.ADMIN)
//                                .requestMatchers(mvc.pattern("/management/health")).permitAll()
//                                .requestMatchers(mvc.pattern("/management/health/**")).permitAll()
//                                .requestMatchers(mvc.pattern("/management/info")).permitAll()
//                                .requestMatchers(mvc.pattern("/management/prometheus")).permitAll()
//                                .requestMatchers(mvc.pattern("/management/**")).hasAuthority(AuthoritiesConstants.ADMIN)
                )
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(exceptions ->
                        exceptions
                                .authenticationEntryPoint(new BearerTokenAuthenticationEntryPoint())
                                .accessDeniedHandler(new BearerTokenAccessDeniedHandler())
                )
                .oauth2ResourceServer(oauth2 -> oauth2.jwt(withDefaults()));
        return http.build();
    }

    @Bean
    MvcRequestMatcher.Builder mvc(HandlerMappingIntrospector introspector) {
        return new MvcRequestMatcher.Builder(introspector);
    }

    // Decoded string from base64 MUST BE AT LEAST 32 CHARACTERS LONG
    @Value("${jwt-key}")
    private String jwtKey;

    @Bean
    public JwtDecoder jwtDecoder(SecurityMetersService metersService) {
        NimbusJwtDecoder jwtDecoder = NimbusJwtDecoder.withSecretKey(getSecretKey()).macAlgorithm(JwtUtils.JWT_ALGORITHM).build();
        return token -> {
            try {
                return jwtDecoder.decode(token);
            } catch (Exception e) {
                if (e.getMessage().contains("Invalid signature")) {
                    metersService.trackTokenInvalidSignature();
                } else if (e.getMessage().contains("Jwt expired at")) {
                    metersService.trackTokenExpired();
                } else if (
                        e.getMessage().contains("Invalid JWT serialization") ||
                                e.getMessage().contains("Malformed token") ||
                                e.getMessage().contains("Invalid unsecured/JWS/JWE")
                ) {
                    metersService.trackTokenMalformed();
                } else {
                    LOG.error("Unknown JWT error {}", e.getMessage());
                }
                throw e;
            }
        };
    }

    @Bean
    public JwtEncoder jwtEncoder() {
        return new NimbusJwtEncoder(new ImmutableSecret<>(getSecretKey()));
    }

    private SecretKey getSecretKey() {
        byte[] keyBytes = Base64.from(jwtKey).decode();
        return new SecretKeySpec(keyBytes, 0, keyBytes.length, JwtUtils.JWT_ALGORITHM.getName());
    }

    @Bean
    public Converter<Jwt, Collection<GrantedAuthority>> jwtAuthoritiesConverter() {
        JwtGrantedAuthoritiesConverter converter = new JwtGrantedAuthoritiesConverter();
        converter.setAuthoritiesClaimName("auth");
        converter.setAuthorityPrefix("");
        return converter;
    }

    @Bean
    public JwtAuthenticationConverter jwtAuthenticationConverter(Converter<Jwt, Collection<GrantedAuthority>> jwtAuthoritiesConverter) {
        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(jwtAuthoritiesConverter);
        return converter;
    }
}
