package br.pucminas.doapp.model;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Instant;

import org.junit.jupiter.api.Test;

class CombinacaoTest {

    private static final Instant AGORA = Instant.parse("2026-11-08T15:00:00Z");

    private final Combinacao combinacao = new Combinacao("d1", "s1", AGORA);

    @Test
    void nasceSugeridaComADataDeGeracao() {
        assertThat(combinacao.getSituacao()).isEqualTo(SituacaoCombinacao.SUGERIDA);
        assertThat(combinacao.getDataGeracao()).isEqualTo(AGORA);
    }

    @Test
    void oReceptorAceita() {
        combinacao.aceitar();

        assertThat(combinacao.getSituacao()).isEqualTo(SituacaoCombinacao.ACEITA);
    }

    @Test
    void oReceptorRecusa() {
        combinacao.recusar();

        assertThat(combinacao.getSituacao()).isEqualTo(SituacaoCombinacao.RECUSADA);
    }

    @Test
    void aRespostaNaoPodeSerTrocadaDepois() {
        combinacao.recusar();

        assertThatThrownBy(combinacao::aceitar).isInstanceOf(IllegalStateException.class);
    }
}
