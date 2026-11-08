package br.pucminas.doapp.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;

import br.pucminas.doapp.model.Combinacao;
import br.pucminas.doapp.model.SituacaoCombinacao;

public interface CombinacaoRepository extends MongoRepository<Combinacao, String> {

    boolean existsByDoacaoIdAndSolicitacaoId(String doacaoId, String solicitacaoId);

    /** Combinações de um conjunto de pedidos numa situação. */
    List<Combinacao> findBySolicitacaoIdInAndSituacao(Collection<String> solicitacaoIds, SituacaoCombinacao situacao);
}
