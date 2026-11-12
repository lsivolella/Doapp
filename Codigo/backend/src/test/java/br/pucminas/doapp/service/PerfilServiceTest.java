package br.pucminas.doapp.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.EnumSet;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import br.pucminas.doapp.dto.DoacaoResposta;
import br.pucminas.doapp.dto.ReservaResposta;
import br.pucminas.doapp.dto.SolicitacaoResposta;
import br.pucminas.doapp.model.SituacaoDoacao;
import br.pucminas.doapp.model.SituacaoReserva;
import br.pucminas.doapp.model.SituacaoSolicitacao;

@ExtendWith(MockitoExtension.class)
class PerfilServiceTest {

    @Mock
    private DoacaoService doacoes;

    @Mock
    private SolicitacaoService solicitacoes;

    @Mock
    private ReservaService reservas;

    @Test
    void contadoresBatemComAsListasDasAbas() {
        when(doacoes.listarMinhas(EnumSet.of(SituacaoDoacao.DISPONIVEL, SituacaoDoacao.RESERVADA)))
                .thenReturn(List.of(mock(DoacaoResposta.class), mock(DoacaoResposta.class)));
        when(doacoes.listarMinhas(EnumSet.of(SituacaoDoacao.ENTREGUE))).thenReturn(List.of(mock(DoacaoResposta.class)));
        when(solicitacoes.listarMinhas(EnumSet.of(SituacaoSolicitacao.ABERTA)))
                .thenReturn(List.of(mock(SolicitacaoResposta.class)));
        when(solicitacoes.listarMinhas(EnumSet.of(SituacaoSolicitacao.ATENDIDA))).thenReturn(List.of());
        when(reservas.listarMinhas(EnumSet.of(SituacaoReserva.PENDENTE, SituacaoReserva.CONFIRMADA)))
                .thenReturn(List.of(mock(ReservaResposta.class), mock(ReservaResposta.class)));
        when(reservas.listarMinhas(EnumSet.of(SituacaoReserva.ENTREGUE))).thenReturn(List.of(mock(ReservaResposta.class)));

        var perfil = new PerfilService(doacoes, solicitacoes, reservas).montar();

        assertThat(perfil.contadores().doando()).isEqualTo(perfil.doando().size()).isEqualTo(2);
        assertThat(perfil.contadores().doados()).isEqualTo(perfil.doados().size()).isEqualTo(1);
        assertThat(perfil.contadores().pedindo()).isEqualTo(3);
        assertThat(perfil.contadores().recebidos()).isEqualTo(1);
    }

    @Test
    void perfilVazioTemTodosOsContadoresZerados() {
        when(doacoes.listarMinhas(any())).thenReturn(List.of());
        when(solicitacoes.listarMinhas(any())).thenReturn(List.of());
        when(reservas.listarMinhas(any())).thenReturn(List.of());

        var contadores = new PerfilService(doacoes, solicitacoes, reservas).montar().contadores();

        assertThat(List.of(contadores.doando(), contadores.doados(), contadores.pedindo(), contadores.recebidos()))
                .containsOnly(0);
    }
}
