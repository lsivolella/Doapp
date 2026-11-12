package br.pucminas.doapp.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import br.pucminas.doapp.model.Reserva;
import br.pucminas.doapp.model.SituacaoReserva;

public interface ReservaRepository extends MongoRepository<Reserva, String> {

    Optional<Reserva> findByDoacaoIdAndReceptorId(String doacaoId, String receptorId);

    List<Reserva> findByDoacaoIdAndSituacaoInOrderByCriadaEmAsc(String doacaoId, Collection<SituacaoReserva> situacoes);

    List<Reserva> findByReceptorIdOrderByAtualizadaEmDesc(String receptorId);

    List<Reserva> findByReceptorIdAndSituacaoInOrderByAtualizadaEmDesc(String receptorId,
            Collection<SituacaoReserva> situacoes);

    long countByDoacaoIdAndSituacao(String doacaoId, SituacaoReserva situacao);
}
