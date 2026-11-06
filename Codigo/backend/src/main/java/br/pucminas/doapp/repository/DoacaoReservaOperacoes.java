package br.pucminas.doapp.repository;

import java.time.Instant;

/** Operações de reserva que precisam ser atômicas no banco; o Spring Data as junta ao {@link DoacaoRepository}. */
public interface DoacaoReservaOperacoes {

    /**
     * Reserva a doação para o receptor, mas só se ela ainda estiver disponível. A condição e a gravação acontecem
     * numa única operação do banco, então, se dois pedidos forem confirmados ao mesmo tempo, só um vence.
     *
     * @return {@code true} se esta chamada reservou a doação; {@code false} se ela já não estava disponível
     */
    boolean reservarSeDisponivel(String doacaoId, String reservaId, String receptorId, Instant agora);
}
