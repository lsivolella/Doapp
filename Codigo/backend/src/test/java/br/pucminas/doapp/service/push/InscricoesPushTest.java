package br.pucminas.doapp.service.push;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;

import br.pucminas.doapp.dto.InscricaoPushRequisicao;
import br.pucminas.doapp.exception.ConflitoException;
import br.pucminas.doapp.exception.DadosInvalidosException;
import br.pucminas.doapp.model.InscricaoPush;
import br.pucminas.doapp.repository.InscricaoPushRepository;
import br.pucminas.doapp.service.ControleAcessoService;

class InscricoesPushTest {

    static final String P256DH = EnvioPushTest.CHAVE_NAVEGADOR;
    static final String AUTH = "BTBZMqHH6r4Tts7J_aSIgg";

    private final InscricaoPushRepository repository = mock(InscricaoPushRepository.class);
    private final EnvioPush envio = mock(EnvioPush.class);
    private final ControleAcessoService acesso = mock(ControleAcessoService.class);
    private final InscricoesPush servico = new InscricoesPush(repository, envio, acesso,
            Clock.fixed(Instant.parse("2026-11-16T12:00:00Z"), ZoneOffset.UTC));

    @BeforeEach
    void preparar() {
        when(envio.ativo()).thenReturn(true);
        when(acesso.idUsuarioAtual()).thenReturn("u1");
        when(repository.findByEndpoint(any())).thenReturn(Optional.empty());
    }

    private static InscricaoPushRequisicao requisicao(String endpoint) {
        return new InscricaoPushRequisicao(endpoint, new InscricaoPushRequisicao.Chaves(P256DH, AUTH));
    }

    @Test
    void guardaOAparelhoDaPessoa() {
        servico.inscrever(requisicao("https://fcm.googleapis.com/fcm/send/abc"));

        var salva = ArgumentCaptor.forClass(InscricaoPush.class);
        verify(repository).save(salva.capture());
        assertThat(salva.getValue().getUsuarioId()).isEqualTo("u1");
        assertThat(salva.getValue().getEndpoint()).isEqualTo("https://fcm.googleapis.com/fcm/send/abc");
    }

    @Test
    void mesmoAparelhoComOutraContaPassaParaAContaNova() {
        var antiga = new InscricaoPush("outra", "https://fcm.googleapis.com/fcm/send/abc", P256DH, AUTH, Instant.EPOCH);
        when(repository.findByEndpoint("https://fcm.googleapis.com/fcm/send/abc")).thenReturn(Optional.of(antiga));

        servico.inscrever(requisicao("https://fcm.googleapis.com/fcm/send/abc"));

        assertThat(antiga.getUsuarioId()).isEqualTo("u1");
        verify(repository).save(antiga);
    }

    @ParameterizedTest
    @ValueSource(strings = { "http://fcm.googleapis.com/x", "https://localhost:8080/api", "https://169.254.169.254/x",
            "https://fcm.googleapis.com.evil.com/x", "não é url" })
    void soAceitaServicosDePushConhecidos(String endpoint) {
        assertThatThrownBy(() -> servico.inscrever(requisicao(endpoint))).isInstanceOf(DadosInvalidosException.class);
        verify(repository, never()).save(any());
    }

    @Test
    void chavesComTamanhoErradoSaoRecusadas() {
        var errada = new InscricaoPushRequisicao("https://fcm.googleapis.com/fcm/send/abc",
                new InscricaoPushRequisicao.Chaves("AAAA", AUTH));

        assertThatThrownBy(() -> servico.inscrever(errada)).isInstanceOf(DadosInvalidosException.class);
    }

    @Test
    void comOPushDesligadoAvisaSemGuardar() {
        when(envio.ativo()).thenReturn(false);

        assertThatThrownBy(() -> servico.inscrever(requisicao("https://fcm.googleapis.com/fcm/send/abc")))
                .isInstanceOf(ConflitoException.class);
    }

    @Test
    void cancelarApagaSoOAparelhoDaPropriaPessoa() {
        servico.cancelar("https://fcm.googleapis.com/fcm/send/abc");

        verify(repository).deleteByEndpointAndUsuarioId("https://fcm.googleapis.com/fcm/send/abc", "u1");
    }
}
