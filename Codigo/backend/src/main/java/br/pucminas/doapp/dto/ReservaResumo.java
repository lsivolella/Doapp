package br.pucminas.doapp.dto;

import br.pucminas.doapp.model.Reserva;
import br.pucminas.doapp.model.SituacaoReserva;

public record ReservaResumo(String id, SituacaoReserva situacao) {

    public static ReservaResumo de(Reserva reserva) {
        return new ReservaResumo(reserva.getId(), reserva.getSituacao());
    }
}
