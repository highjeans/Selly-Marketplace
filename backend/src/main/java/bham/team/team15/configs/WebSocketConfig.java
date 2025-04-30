package bham.team.team15.configs;

import bham.team.team15.controllers.CryptoController;
import bham.team.team15.services.KeyVerifyService;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {
    private final KeyVerifyService keyVerifyService;

    public WebSocketConfig(KeyVerifyService keyVerifyService) {
        this.keyVerifyService = keyVerifyService;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(new CryptoController(keyVerifyService), "/crypto").addInterceptors(new WebSocketHandshakeInterceptor()).setAllowedOrigins("*"); // TODO change allowed origins
    }
}
