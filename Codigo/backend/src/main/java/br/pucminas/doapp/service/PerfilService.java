package br.pucminas.doapp.service;

import java.util.EnumSet;

import org.springframework.stereotype.Service;

import br.pucminas.doapp.dto.PerfilResposta;
import br.pucminas.doapp.dto.PerfilResposta.Pedidos;
import br.pucminas.doapp.model.SituacaoDoacao;
import br.pucminas.doapp.model.SituacaoReserva;
import br.pucminas.doapp.model.SituacaoSolicitacao;

@Service
public class PerfilService {

    private final DoacaoService doacoes;
    private final SolicitacaoService solicitacoes;
    private final ReservaService reservas;

    public PerfilService(DoacaoService doacoes, SolicitacaoService solicitacoes, ReservaService reservas) {
        this.doacoes = doacoes;
        this.solicitacoes = solicitacoes;
        this.reservas = reservas;
    }

    public PerfilResposta montar() {
        var doando = doacoes.listarMinhas(EnumSet.of(SituacaoDoacao.DISPONIVEL, SituacaoDoacao.RESERVADA));
        var doados = doacoes.listarMinhas(EnumSet.of(SituacaoDoacao.ENTREGUE));
        var pedindo = new Pedidos(
                solicitacoes.listarMinhas(EnumSet.of(SituacaoSolicitacao.ABERTA)),
                reservas.listarMinhas(EnumSet.of(SituacaoReserva.PENDENTE, SituacaoReserva.CONFIRMADA)));
        var recebidos = new Pedidos(
                solicitacoes.listarMinhas(EnumSet.of(SituacaoSolicitacao.ATENDIDA)),
                reservas.listarMinhas(EnumSet.of(SituacaoReserva.ENTREGUE)));
        return PerfilResposta.de(doando, doados, pedindo, recebidos);
    }
}
