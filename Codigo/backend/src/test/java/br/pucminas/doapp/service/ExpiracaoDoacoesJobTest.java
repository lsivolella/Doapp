package br.pucminas.doapp.service;

import static br.pucminas.doapp.service.DoacaoFixtures.AGORA;
import static br.pucminas.doapp.service.DoacaoFixtures.RELOGIO;
import static br.pucminas.doapp.service.DoacaoFixtures.rascunhoCompleto;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.contains;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Duration;
import java.util.EnumSet;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.SituacaoDoacao;
import br.pucminas.doapp.model.Reserva;
import br.pucminas.doapp.model.SituacaoReserva;
import br.pucminas.doapp.repository.DoacaoRepository;
import br.pucminas.doapp.repository.ReservaRepository;

@ExtendWith(MockitoExtension.class)
class ExpiracaoDoacoesJobTest {

    @Mock
    private DoacaoRepository repository;

    @Mock
    private ReservaRepository reservas;

    @Mock
    private NotificacaoService notificacoes;

    @Test
    void expiraAsDoacoesDisponiveisVencidas() {
        Doacao vencida = publicadaHa(31);
        when(repository.findBySituacaoAndExpiraEmBefore(SituacaoDoacao.DISPONIVEL, AGORA)).thenReturn(List.of(vencida));

        int expiradas = new ExpiracaoDoacoesJob(repository, reservas, notificacoes, RELOGIO).expirarVencidas();

        assertThat(expiradas).isEqualTo(1);
        assertThat(vencida.getSituacao()).isEqualTo(SituacaoDoacao.EXPIRADA);
        assertThat(vencida.getAtualizadaEm()).isEqualTo(AGORA);
        verify(repository).saveAll(List.of(vencida));
    }

    @Test
    void encerraOsPedidosPendentesDaDoacaoQueExpirou() {
        Doacao vencida = publicadaHa(31);
        var pedido = new Reserva("d1", "receptor-1", AGORA.minus(Duration.ofDays(2)));
        when(repository.findBySituacaoAndExpiraEmBefore(SituacaoDoacao.DISPONIVEL, AGORA)).thenReturn(List.of(vencida));
        when(reservas.findByDoacaoIdAndSituacaoInOrderByCriadaEmAsc("d1", EnumSet.of(SituacaoReserva.PENDENTE)))
                .thenReturn(List.of(pedido));

        new ExpiracaoDoacoesJob(repository, reservas, notificacoes, RELOGIO).expirarVencidas();

        assertThat(pedido.getSituacao()).isEqualTo(SituacaoReserva.ENCERRADA);
        verify(reservas).saveAll(List.of(pedido));
        verify(notificacoes).avisarSobreDoacao(eq("u1"), any(), contains("prazo"), any(), eq("/doacoes/d1"));
        verify(notificacoes).avisarSobreDoacao(eq("receptor-1"), any(), contains("não está mais disponível"),
                anyString(), anyString());
    }

    @Test
    void semDoacoesVencidasNaoGravaNada() {
        when(repository.findBySituacaoAndExpiraEmBefore(SituacaoDoacao.DISPONIVEL, AGORA)).thenReturn(List.of());

        assertThat(new ExpiracaoDoacoesJob(repository, reservas, notificacoes, RELOGIO).expirarVencidas()).isZero();
        verify(repository, never()).saveAll(any());
    }

    private static Doacao publicadaHa(int dias) {
        Doacao doacao = rascunhoCompleto("d1", "u1");
        doacao.publicar(AGORA.minus(Duration.ofDays(dias)), Duration.ofDays(30));
        return doacao;
    }
}
