package br.pucminas.doapp.repository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import br.pucminas.doapp.model.Mensagem;

public interface MensagemRepository extends MongoRepository<Mensagem, String>, MensagemLeituraOperacoes {

    /** As mensagens mais recentes de uma conversa, da mais nova para a mais antiga (a primeira página). */
    List<Mensagem> findByConversaIdOrderByEnviadaEmDesc(String conversaId, Pageable pageable);

    /**
     * Mensagens enviadas a partir do instante informado, para a consulta periódica do bate-papo. Inclui o próprio
     * instante para não perder duas mensagens do mesmo milissegundo; quem consulta descarta as que já tem pelo id.
     */
    List<Mensagem> findByConversaIdAndEnviadaEmGreaterThanEqualOrderByEnviadaEmAsc(String conversaId, Instant desde);

    /** Mensagens que uma pessoa ainda não leu numa conversa (as que a outra pessoa mandou). */
    long countByConversaIdAndRemetenteIdNotAndLidaFalse(String conversaId, String usuarioId);

    long countByConversaIdInAndRemetenteIdNotAndLidaFalse(Collection<String> conversaIds, String usuarioId);
}
