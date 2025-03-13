package bham.team.team15.configs;

import bham.team.team15.services.ListingService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.format.FormatterRegistry;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.slf4j.LoggerFactory;
import org.slf4j.Logger;

@Configuration
@EnableWebMvc
public class WebConfig implements WebMvcConfigurer {
    @Value("${cors-frontend-url}")
    private String allow;

    private final Logger LOG = LoggerFactory.getLogger(WebConfig.class);

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        LOG.info("CORS, allowing from: {}", allow);
        // Other than this defaults is ok for now.
        registry
                .addMapping("/**")
                .allowedOrigins(allow)
                .allowedMethods("*");
    }

    @Override
    public void addFormatters(FormatterRegistry registry) {
        // Allow listing search types to be lowercase.
        registry.addConverter(ListingService.searchTypeConverter);
    }
}
