package bham.team.team15.config;

import javax.sql.DataSource;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.provisioning.JdbcUserDetailsManager;
import org.springframework.security.provisioning.UserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {
    final String USER_PWD_HASH = "{bcrypt}$2a$10$T9/Noe90jKqv2MTU7HkCquzQN8kOJsct7CGGd1IFRbxyJAAr2szxa";
    final String ADMIN_PWD_HASH = "{bcrypt}$2a$10$A6y.YPhId4ogmgpZaQXZROWS4gUBY.Jp2R3GcANU/N2C.h6Wsc8mi";

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity chainBuilder) throws Exception {
        // All requests have to come from authenticated users.
        chainBuilder.authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
                // Users are authenticated using the "HTTP Basic" method.
                .httpBasic(Customizer.withDefaults());
        return chainBuilder.build();
    }

    @Bean
    UserDetailsManager users(DataSource data) {
        final var default_user = User.withUsername("team15")
                .password(USER_PWD_HASH)
                .roles("USER")
                .build();

        final var admin = User.withUsername("admin")
                .roles("USER", "ADMIN")
                .password(ADMIN_PWD_HASH)
                .build();

        /*
         * var users = new JdbcUserDetailsManager(data);
         * users.createUser(default_user);
         * users.createUser(admin);
         * return users;
         */
        return new InMemoryUserDetailsManager(default_user, admin);
    }
}
