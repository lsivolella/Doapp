package br.pucminas.doapp.dto;

import java.time.Instant;

import br.pucminas.doapp.model.Combinacao;
import br.pucminas.doapp.model.SituacaoCombinacao;
import br.pucminas.doapp.model.Solicitacao;
import br.pucminas.doapp.model.Urgencia;

/** Sugestão mostrada ao receptor: a doação compatível e o pedido dele que ela atende. */
public record CombinacaoResposta(
        String id,
        SituacaoCombinacao situacao,
        Instant dataGeracao,
        PedidoResumo pedido,
        DoacaoResposta doacao) {

    public record PedidoResumo(String id, String titulo, Urgencia urgencia) {
    }

    public static CombinacaoResposta de(Combinacao combinacao, Solicitacao solicitacao, DoacaoResposta doacao) {
        return new CombinacaoResposta(
                combinacao.getId(),
                combinacao.getSituacao(),
                combinacao.getDataGeracao(),
                new PedidoResumo(solicitacao.getId(), solicitacao.getTitulo(), solicitacao.getUrgencia()),
                doacao);
    }
}
