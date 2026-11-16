package br.pucminas.doapp.service.push;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;

import br.pucminas.doapp.config.PushProperties;
import br.pucminas.doapp.model.InscricaoPush;
import br.pucminas.doapp.repository.InscricaoPushRepository;
import tools.jackson.databind.json.JsonMapper;

class EnvioPushTest {

    static final String PUBLICA = "BBQrcecx0h-8D-kvm745TClHEULgAcIpun_oI8GlKSq2APSIm-dDANpRA_Jy0nstRW7bOAkYFc5M-c-HpIWZo8I";
    static final String PRIVADA = "lv01TeM9wrioxv5vVGu5WKo-VQl0JFSjFtq59o7v0a0";
    static final String CHAVE_NAVEGADOR =
            "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4";

    record Envio(URI destino, Map<String, String> cabecalhos, byte[] corpo) {
    }

    private final InscricaoPushRepository inscricoes = mock(InscricaoPushRepository.class);
    private final List<Envio> enviados = new ArrayList<>();
    private int resposta = 201;

    private EnvioPush envio(PushProperties propriedades) {
        CanalPush canal = (destino, cabecalhos, corpo) -> {
            enviados.add(new Envio(destino, cabecalhos, corpo));
            return resposta;
        };
        return new EnvioPush(inscricoes, canal, JsonMapper.builder().build(), propriedades,
                Clock.fixed(Instant.parse("2026-11-16T12:00:00Z"), ZoneOffset.UTC));
    }

    private static InscricaoPush inscricao(String endpoint) {
        return new InscricaoPush("u1", endpoint, CHAVE_NAVEGADOR, "BTBZMqHH6r4Tts7J_aSIgg", Instant.now());
    }

    @Test
    void enviaCifradoParaCadaAparelhoDaPessoa() {
        when(inscricoes.findByUsuarioId("u1")).thenReturn(List.of(
                inscricao("https://fcm.googleapis.com/fcm/send/a"), inscricao("https://updates.push.services.mozilla.com/wpush/v2/b")));

        envio(new PushProperties(PUBLICA, PRIVADA, null)).enviar("u1", new AvisoPush("Oi", "Tudo bem?", "/bate-papo/c1", "c1"));

        assertThat(enviados).hasSize(2);
        Envio primeiro = enviados.getFirst();
        assertThat(primeiro.destino()).hasToString("https://fcm.googleapis.com/fcm/send/a");
        assertThat(primeiro.cabecalhos())
                .containsEntry("Content-Encoding", "aes128gcm")
                .containsEntry("TTL", "86400")
                .hasEntrySatisfying("Authorization", valor -> assertThat(valor).startsWith("vapid t=").endsWith("k=" + PUBLICA));
        assertThat(new String(primeiro.corpo(), StandardCharsets.ISO_8859_1)).doesNotContain("Tudo bem?");
        assertThat(primeiro.corpo().length).isGreaterThan(86);
    }

    @Test
    void aparelhoQueSaiuDoServicoEApagado() {
        InscricaoPush vencida = inscricao("https://fcm.googleapis.com/fcm/send/velha");
        when(inscricoes.findByUsuarioId("u1")).thenReturn(List.of(vencida));
        resposta = 410;

        envio(new PushProperties(PUBLICA, PRIVADA, null)).enviar("u1", new AvisoPush("Oi", "", "/", "t"));

        verify(inscricoes).delete(vencida);
    }

    @Test
    void semChavesOPushFicaDesligado() {
        EnvioPush desligado = envio(new PushProperties("", "", null));

        desligado.enviar("u1", new AvisoPush("Oi", "", "/", "t"));

        assertThat(desligado.ativo()).isFalse();
        assertThat(desligado.chavePublica()).isNull();
        verify(inscricoes, never()).findByUsuarioId("u1");
    }
}
