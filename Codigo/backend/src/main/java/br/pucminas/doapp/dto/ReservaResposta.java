package br.pucminas.doapp.dto;

import java.time.Instant;

import br.pucminas.doapp.model.ConfirmacaoEntrega;
import br.pucminas.doapp.model.Reserva;
import br.pucminas.doapp.model.SituacaoReserva;

public record ReservaResposta(
        String id,
        String doacaoId,
        String doacaoTitulo,
        SituacaoReserva situacao,
        String receptorNome,
        Instant criadaEm,
        Instant atualizadaEm,
        Instant confirmadaEm,
        Instant entregueEm,
        Instant encerradaEm,
        String conversaId,
        boolean souDoador,
        boolean souReceptor,
        String codigoEntrega,
        ConfirmacaoEntrega confirmacaoEntrega) {

    public static ReservaResposta de(Reserva reserva, String doacaoTitulo, String receptorNome, boolean souDoador,
            boolean souReceptor) {
        return new ReservaResposta(
                reserva.getId(),
                reserva.getDoacaoId(),
                doacaoTitulo,
                reserva.getSituacao(),
                souDoador ? receptorNome : null,
                reserva.getCriadaEm(),
                reserva.getAtualizadaEm(),
                reserva.getConfirmadaEm(),
                reserva.getEntregueEm(),
                reserva.getEncerradaEm(),
                reserva.getConversaId(),
                souDoador,
                souReceptor,
                souReceptor && reserva.estaConfirmada() ? reserva.getCodigoEntrega() : null,
                reserva.getConfirmacaoEntrega());
    }
}
