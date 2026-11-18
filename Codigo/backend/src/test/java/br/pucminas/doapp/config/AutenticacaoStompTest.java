package br.pucminas.doapp.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.security.Principal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessageDeliveryException;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.oauth2.jwt.BadJwtException;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;

class AutenticacaoStompTest {

    private final JwtDecoder decodificador = mock(JwtDecoder.class);
    private final AutenticacaoStomp autenticacao = new AutenticacaoStomp(decodificador);
    private final MessageChannel canal = mock(MessageChannel.class);

    private static Message<byte[]> quadro(StompCommand comando, String autorizacao, String destino, Principal usuario) {
        StompHeaderAccessor acesso = StompHeaderAccessor.create(comando);
        if (autorizacao != null) {
            acesso.addNativeHeader("Authorization", autorizacao);
        }
        if (destino != null) {
            acesso.setDestination(destino);
        }
        acesso.setUser(usuario);
        acesso.setLeaveMutable(true);
        return MessageBuilder.createMessage(new byte[0], acesso.getMessageHeaders());
    }

    private static Jwt token(String usuarioId) {
        return new Jwt("abc", Instant.now(), Instant.now().plusSeconds(60), Map.of("alg", "HS256"), Map.of("sub", usuarioId));
    }

    @Test
    void conectarComTokenValidoIdentificaOUsuario() {
        when(decodificador.decode("abc")).thenReturn(token("maria"));

        Message<?> resultado = autenticacao.preSend(quadro(StompCommand.CONNECT, "Bearer abc", null, null), canal);

        assertThat(StompHeaderAccessor.wrap(resultado).getUser().getName()).isEqualTo("maria");
    }

    @Test
    void conectarSemTokenOuComTokenInvalidoERecusado() {
        when(decodificador.decode("vencido")).thenThrow(new BadJwtException("expirado"));

        assertThatThrownBy(() -> autenticacao.preSend(quadro(StompCommand.CONNECT, null, null, null), canal))
                .isInstanceOf(MessageDeliveryException.class).hasMessage(AutenticacaoStomp.SEM_SESSAO);
        assertThatThrownBy(() -> autenticacao.preSend(quadro(StompCommand.CONNECT, "Bearer vencido", null, null), canal))
                .isInstanceOf(MessageDeliveryException.class);
    }

    @Test
    void soAssinaAPropriaFilaDoBatePapo() {
        var maria = new UsernamePasswordAuthenticationToken("maria", null, List.of());

        autenticacao.preSend(quadro(StompCommand.SUBSCRIBE, null, "/user/queue/bate-papo", maria), canal);

        assertThatThrownBy(() -> autenticacao.preSend(quadro(StompCommand.SUBSCRIBE, null, "/queue/bate-papo-joao", maria), canal))
                .isInstanceOf(MessageDeliveryException.class);
        assertThatThrownBy(() -> autenticacao.preSend(quadro(StompCommand.SUBSCRIBE, null, "/user/queue/bate-papo", null), canal))
                .isInstanceOf(MessageDeliveryException.class);
    }

    @Test
    void clienteNaoEnviaMensagensPeloSocket() {
        var maria = new UsernamePasswordAuthenticationToken("maria", null, List.of());

        assertThatThrownBy(() -> autenticacao.preSend(quadro(StompCommand.SEND, null, "/user/joao/queue/bate-papo", maria), canal))
                .isInstanceOf(MessageDeliveryException.class);
    }
}
