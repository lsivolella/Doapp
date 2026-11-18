package br.pucminas.doapp;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.lang.reflect.Type;
import java.time.Instant;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.TimeUnit;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.messaging.converter.JacksonJsonMessageConverter;
import org.springframework.messaging.simp.stomp.StompFrameHandler;
import org.springframework.messaging.simp.stomp.StompHeaders;
import org.springframework.messaging.simp.stomp.StompSession;
import org.springframework.messaging.simp.stomp.StompSessionHandlerAdapter;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.web.socket.WebSocketHttpHeaders;
import org.springframework.web.socket.client.standard.StandardWebSocketClient;
import org.springframework.web.socket.messaging.WebSocketStompClient;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.mongodb.MongoDBContainer;

import br.pucminas.doapp.dto.EventoBatePapo;
import br.pucminas.doapp.model.LocalizacaoConta;
import br.pucminas.doapp.model.TipoConta;
import br.pucminas.doapp.model.Usuario;
import br.pucminas.doapp.repository.UsuarioRepository;
import br.pucminas.doapp.service.EventosBatePapo;
import br.pucminas.doapp.service.TokenService;
import br.pucminas.doapp.service.email.EnvioEmail;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = "doapp.cors.origens-permitidas=http://localhost")
@Testcontainers(disabledWithoutDocker = true)
class BatePapoTempoRealTest {

    @Container
    @ServiceConnection
    static MongoDBContainer mongo = new MongoDBContainer("mongo:8");

    @MockitoBean
    private EnvioEmail email;

    @LocalServerPort
    private int porta;

    @Autowired
    private UsuarioRepository usuarios;

    @Autowired
    private TokenService tokens;

    @Autowired
    private EventosBatePapo eventos;

    private final WebSocketStompClient cliente = new WebSocketStompClient(new StandardWebSocketClient());

    @AfterEach
    void parar() {
        cliente.stop();
    }

    private Usuario criarUsuario(String email) {
        return usuarios.save(new Usuario(TipoConta.PESSOA_FISICA, "Maria", email, "31999998888",
                new LocalizacaoConta("Savassi", "Belo Horizonte", "MG"), "hash", Instant.now()));
    }

    private StompSession conectar(String token) throws Exception {
        cliente.setMessageConverter(new JacksonJsonMessageConverter());
        var cabecalhos = new StompHeaders();
        if (token != null) {
            cabecalhos.add("Authorization", "Bearer " + token);
        }
        var http = new WebSocketHttpHeaders();
        http.setOrigin("http://localhost");
        return cliente.connectAsync("ws://localhost:" + porta + "/api/ws", http, cabecalhos,
                new StompSessionHandlerAdapter() { }).get(5, TimeUnit.SECONDS);
    }

    @Test
    void eventoChegaSoParaQuemEstaConectadoComOProprioToken() throws Exception {
        Usuario maria = criarUsuario("maria-ws@doapp.dev");
        Usuario joao = criarUsuario("joao-ws@doapp.dev");
        BlockingQueue<EventoBatePapo> daMaria = new ArrayBlockingQueue<>(5);
        BlockingQueue<EventoBatePapo> doJoao = new ArrayBlockingQueue<>(5);

        assinar(conectar(tokens.emitir(maria.getId(), maria.getVersaoSessao(), false).token()), daMaria);
        assinar(conectar(tokens.emitir(joao.getId(), joao.getVersaoSessao(), false).token()), doJoao);
        Thread.sleep(300);

        eventos.enviar(maria.getId(), EventoBatePapo.leitura("c1"));

        EventoBatePapo recebido = daMaria.poll(5, TimeUnit.SECONDS);
        assertThat(recebido).isNotNull();
        assertThat(recebido.tipo()).isEqualTo(EventoBatePapo.Tipo.LEITURA);
        assertThat(recebido.conversaId()).isEqualTo("c1");
        assertThat(doJoao.poll(500, TimeUnit.MILLISECONDS)).isNull();
    }

    @Test
    void semTokenAConexaoERecusada() {
        assertThatThrownBy(() -> conectar(null)).isNotNull();
    }

    private static void assinar(StompSession sessao, BlockingQueue<EventoBatePapo> fila) {
        sessao.subscribe("/user/queue/bate-papo", new StompFrameHandler() {
            @Override
            public Type getPayloadType(StompHeaders cabecalhos) {
                return EventoBatePapo.class;
            }

            @Override
            public void handleFrame(StompHeaders cabecalhos, Object carga) {
                fila.add((EventoBatePapo) carga);
            }
        });
    }
}
