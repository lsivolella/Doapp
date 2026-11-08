package br.pucminas.doapp.dto;

import java.time.Instant;

import br.pucminas.doapp.model.Reserva;
import br.pucminas.doapp.model.SituacaoReserva;

/**
 * Pedido de reserva devolvido pela API. Não traz o id do receptor nem contatos dele (RNF03).
 *
 * <p>{@code receptorNome} só vai para o doador, e é o primeiro nome (ou o nome da instituição); o resto fica
 * para a conversa. {@code souDoador} e {@code souReceptor} dizem ao front-end quais ações mostrar.
 */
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
        boolean souReceptor) {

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
                souReceptor);
    }
}
