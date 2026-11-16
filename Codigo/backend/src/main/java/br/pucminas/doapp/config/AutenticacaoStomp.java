package br.pucminas.doapp.config;

import java.util.List;

import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessageDeliveryException;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.stereotype.Component;

@Component
public class AutenticacaoStomp implements ChannelInterceptor {

    static final String SEM_SESSAO = "Entre na sua conta para receber as mensagens na hora.";
    static final String DESTINO_PROIBIDO = "Este canal não existe.";

    private final JwtDecoder jwt;

    public AutenticacaoStomp(JwtDecoder jwt) {
        this.jwt = jwt;
    }

    @Override
    public Message<?> preSend(Message<?> mensagem, MessageChannel canal) {
        StompHeaderAccessor acesso = MessageHeaderAccessor.getAccessor(mensagem, StompHeaderAccessor.class);
        if (acesso == null || acesso.getCommand() == null) {
            return mensagem;
        }
        switch (acesso.getCommand()) {
            case CONNECT, STOMP -> acesso.setUser(autenticar(acesso.getFirstNativeHeader("Authorization")));
            case SUBSCRIBE -> exigirFilaPropria(acesso);
            case SEND -> throw new MessageDeliveryException(DESTINO_PROIBIDO);
            default -> {
            }
        }
        return mensagem;
    }

    private UsernamePasswordAuthenticationToken autenticar(String cabecalho) {
        if (cabecalho == null || !cabecalho.startsWith("Bearer ")) {
            throw new MessageDeliveryException(SEM_SESSAO);
        }
        try {
            String usuarioId = jwt.decode(cabecalho.substring("Bearer ".length()).strip()).getSubject();
            return new UsernamePasswordAuthenticationToken(usuarioId, null, List.of());
        } catch (JwtException ex) {
            throw new MessageDeliveryException(SEM_SESSAO);
        }
    }

    private static void exigirFilaPropria(StompHeaderAccessor acesso) {
        String destino = acesso.getDestination();
        if (acesso.getUser() == null || destino == null || !destino.equals("/user" + WebSocketConfig.FILA_BATE_PAPO)) {
            throw new MessageDeliveryException(DESTINO_PROIBIDO);
        }
    }
}
