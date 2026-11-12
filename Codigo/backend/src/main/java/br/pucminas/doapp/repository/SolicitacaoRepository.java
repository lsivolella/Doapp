package br.pucminas.doapp.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import br.pucminas.doapp.model.Solicitacao;
import br.pucminas.doapp.model.SituacaoSolicitacao;
import br.pucminas.doapp.model.Urgencia;

public interface SolicitacaoRepository extends MongoRepository<Solicitacao, String> {

    /** Pedidos numa situação e urgência, do mais recente para o mais antigo. */
    List<Solicitacao> findBySituacaoAndUrgenciaOrderByDataCadastroDesc(SituacaoSolicitacao situacao, Urgencia urgencia,
            Pageable pageable);

    List<Solicitacao> findByReceptorIdAndSituacao(String receptorId, SituacaoSolicitacao situacao);

    /** Candidatos a combinar com uma doação da mesma categoria. */
    List<Solicitacao> findBySituacaoAndCategoriaId(SituacaoSolicitacao situacao, String categoriaId);

    List<Solicitacao> findByReceptorIdAndSituacaoInOrderByAtualizadaEmDesc(String receptorId,
            Collection<SituacaoSolicitacao> situacoes);
}
