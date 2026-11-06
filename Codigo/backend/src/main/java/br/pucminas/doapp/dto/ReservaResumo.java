package br.pucminas.doapp.dto;

import br.pucminas.doapp.model.Reserva;
import br.pucminas.doapp.model.SituacaoReserva;

/** O pedido do usuário logado para uma doação, como aparece dentro da {@link DoacaoResposta}. */
public record ReservaResumo(String id, SituacaoReserva situacao) {

    public static ReservaResumo de(Reserva reserva) {
        return new ReservaResumo(reserva.getId(), reserva.getSituacao());
    }
}
