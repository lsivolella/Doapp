package br.pucminas.doapp.model;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Instant;

import org.junit.jupiter.api.Test;

class ReservaTest {

    private static final Instant AGORA = Instant.parse("2026-11-06T12:00:00Z");
    private static final Instant DEPOIS = AGORA.plusSeconds(3600);

    private static Reserva pendente() {
        return new Reserva("doacao-1", "receptor-1", AGORA);
    }

    private static Reserva confirmada() {
        Reserva reserva = pendente();
        reserva.confirmar(AGORA);
        return reserva;
    }

    @Test
    void nasceComoPedidoPendente() {
        Reserva reserva = pendente();

        assertThat(reserva.getSituacao()).isEqualTo(SituacaoReserva.PENDENTE);
        assertThat(reserva.getDoacaoId()).isEqualTo("doacao-1");
        assertThat(reserva.getReceptorId()).isEqualTo("receptor-1");
        assertThat(reserva.getCriadaEm()).isEqualTo(AGORA);
        assertThat(reserva.estaAtiva()).isTrue();
    }

    @Test
    void confirmarSoServeParaPedidoPendente() {
        Reserva reserva = pendente();

        reserva.confirmar(DEPOIS);

        assertThat(reserva.getSituacao()).isEqualTo(SituacaoReserva.CONFIRMADA);
        assertThat(reserva.getConfirmadaEm()).isEqualTo(DEPOIS);
        assertThatThrownBy(() -> reserva.confirmar(DEPOIS)).isInstanceOf(IllegalStateException.class);
    }

    @Test
    void receptorCancelaPedidoPendenteOuConfirmado() {
        Reserva pendente = pendente();
        pendente.cancelar(DEPOIS);
        Reserva confirmada = confirmada();
        confirmada.cancelar(DEPOIS);

        assertThat(pendente.getSituacao()).isEqualTo(SituacaoReserva.CANCELADA);
        assertThat(confirmada.getSituacao()).isEqualTo(SituacaoReserva.CANCELADA);
        assertThat(confirmada.getEncerradaEm()).isEqualTo(DEPOIS);
        assertThatThrownBy(() -> confirmada.cancelar(DEPOIS)).isInstanceOf(IllegalStateException.class);
    }

    @Test
    void doadorSoRevogaPedidoConfirmado() {
        assertThatThrownBy(() -> pendente().revogar(DEPOIS)).isInstanceOf(IllegalStateException.class);

        Reserva reserva = confirmada();
        reserva.revogar(DEPOIS);

        assertThat(reserva.getSituacao()).isEqualTo(SituacaoReserva.REVOGADA);
    }

    @Test
    void soPedidoPendenteEhEncerrado() {
        Reserva reserva = pendente();
        reserva.encerrar(DEPOIS);

        assertThat(reserva.getSituacao()).isEqualTo(SituacaoReserva.ENCERRADA);
        assertThatThrownBy(() -> confirmada().encerrar(DEPOIS)).isInstanceOf(IllegalStateException.class);
    }

    @Test
    void entregarSoDepoisDeConfirmado() {
        assertThatThrownBy(() -> pendente().entregar(DEPOIS)).isInstanceOf(IllegalStateException.class);

        Reserva reserva = confirmada();
        reserva.entregar(DEPOIS);

        assertThat(reserva.getSituacao()).isEqualTo(SituacaoReserva.ENTREGUE);
        assertThat(reserva.getEntregueEm()).isEqualTo(DEPOIS);
        assertThat(reserva.estaAtiva()).isFalse();
    }

    @Test
    void pedidoEncerradoPodeSerRefeitoMasNaoOAtivoNemOEntregue() {
        Reserva cancelada = confirmada();
        cancelada.cancelar(AGORA);

        cancelada.pedirNovamente(DEPOIS);

        assertThat(cancelada.getSituacao()).isEqualTo(SituacaoReserva.PENDENTE);
        assertThat(cancelada.getCriadaEm()).isEqualTo(DEPOIS);
        assertThat(cancelada.getConfirmadaEm()).isNull();
        assertThat(cancelada.getEncerradaEm()).isNull();
        assertThatThrownBy(() -> pendente().pedirNovamente(DEPOIS)).isInstanceOf(IllegalStateException.class);
        Reserva entregue = confirmada();
        entregue.entregar(AGORA);
        assertThatThrownBy(() -> entregue.pedirNovamente(DEPOIS)).isInstanceOf(IllegalStateException.class);
    }

    @Test
    void codigoDeEntregaSoConfereComOsMesmosNumeros() {
        Reserva reserva = pendente();
        reserva.confirmar(AGORA, "482913");

        assertThat(reserva.codigoConfere("482913")).isTrue();
        assertThat(reserva.codigoConfere("482914")).isFalse();
        assertThat(reserva.codigoConfere(null)).isFalse();
    }

    @Test
    void entregaPorCodigoFicaRegistrada() {
        Reserva reserva = pendente();
        reserva.confirmar(AGORA, "482913");

        reserva.entregar(DEPOIS, ConfirmacaoEntrega.CODIGO);

        assertThat(reserva.getSituacao()).isEqualTo(SituacaoReserva.ENTREGUE);
        assertThat(reserva.getConfirmacaoEntrega()).isEqualTo(ConfirmacaoEntrega.CODIGO);
    }

    @Test
    void pedirDeNovoDescartaOCodigoAntigo() {
        Reserva reserva = pendente();
        reserva.confirmar(AGORA, "482913");
        reserva.cancelar(AGORA);

        reserva.pedirNovamente(DEPOIS);

        assertThat(reserva.getCodigoEntrega()).isNull();
    }
}
