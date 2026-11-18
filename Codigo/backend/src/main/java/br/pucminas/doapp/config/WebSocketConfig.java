package br.pucminas.doapp.config;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.scheduling.concurrent.ThreadPoolTaskScheduler;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    public static final String ENDPOINT = "/api/ws";
    public static final String FILA_BATE_PAPO = "/queue/bate-papo";

    private final AutenticacaoStomp autenticacao;
    private final List<String> origens;

    public WebSocketConfig(AutenticacaoStomp autenticacao,
            @Value("${doapp.cors.origens-permitidas}") List<String> origens) {
        this.autenticacao = autenticacao;
        this.origens = origens;
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registro) {
        registro.addEndpoint(ENDPOINT).setAllowedOrigins(origens.toArray(String[]::new));
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registro) {
        registro.enableSimpleBroker("/queue").setHeartbeatValue(new long[] { 20_000, 20_000 })
                .setTaskScheduler(agendador());
        registro.setUserDestinationPrefix("/user");
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registro) {
        registro.interceptors(autenticacao);
    }

    private static ThreadPoolTaskScheduler agendador() {
        var agendador = new ThreadPoolTaskScheduler();
        agendador.setPoolSize(1);
        agendador.setThreadNamePrefix("ws-batimento-");
        agendador.initialize();
        return agendador;
    }
}
