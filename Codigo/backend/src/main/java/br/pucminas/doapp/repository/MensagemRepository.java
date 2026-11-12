package br.pucminas.doapp.repository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import br.pucminas.doapp.model.Mensagem;

public interface MensagemRepository extends MongoRepository<Mensagem, String>, MensagemLeituraOperacoes {

    List<Mensagem> findByConversaIdOrderByEnviadaEmDesc(String conversaId, Pageable pageable);

    List<Mensagem> findByConversaIdAndEnviadaEmGreaterThanEqualOrderByEnviadaEmAsc(String conversaId, Instant desde);

    long countByConversaIdAndRemetenteIdNotAndLidaFalse(String conversaId, String usuarioId);

    long countByConversaIdInAndRemetenteIdNotAndLidaFalse(Collection<String> conversaIds, String usuarioId);
}
