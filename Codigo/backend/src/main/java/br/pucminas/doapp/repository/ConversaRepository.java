package br.pucminas.doapp.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import br.pucminas.doapp.model.Conversa;

public interface ConversaRepository extends MongoRepository<Conversa, String> {

    /** Conversas de uma pessoa, da mais recentemente movimentada para a mais antiga. */
    List<Conversa> findByParticipantesOrderByAtualizadaEmDesc(String usuarioId);

    Optional<Conversa> findByDoacaoIdAndInteressadoId(String doacaoId, String interessadoId);

    Optional<Conversa> findBySolicitacaoIdAndInteressadoId(String solicitacaoId, String interessadoId);
}
