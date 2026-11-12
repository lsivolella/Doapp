package br.pucminas.doapp.repository;

import java.time.Instant;

public interface DoacaoReservaOperacoes {

    boolean reservarSeDisponivel(String doacaoId, String reservaId, String receptorId, Instant agora);
}
