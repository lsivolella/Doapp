package br.pucminas.doapp.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import br.pucminas.doapp.model.Reserva;
import br.pucminas.doapp.model.SituacaoReserva;

public interface ReservaRepository extends MongoRepository<Reserva, String> {

    /** O pedido de um receptor para uma doação (há no máximo um por par). */
    Optional<Reserva> findByDoacaoIdAndReceptorId(String doacaoId, String receptorId);

    /** Pedidos de uma doação numa das situações, do mais antigo para o mais novo. */
    List<Reserva> findByDoacaoIdAndSituacaoInOrderByCriadaEmAsc(String doacaoId, Collection<SituacaoReserva> situacoes);

    /** Pedidos feitos por um receptor, dos mais recentemente movimentados para os mais antigos. */
    List<Reserva> findByReceptorIdOrderByAtualizadaEmDesc(String receptorId);

    List<Reserva> findByReceptorIdAndSituacaoInOrderByAtualizadaEmDesc(String receptorId,
            Collection<SituacaoReserva> situacoes);

    long countByDoacaoIdAndSituacao(String doacaoId, SituacaoReserva situacao);
}
