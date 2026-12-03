package br.pucminas.doapp.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import br.pucminas.doapp.model.Solicitacao;
import br.pucminas.doapp.model.SituacaoSolicitacao;
import br.pucminas.doapp.model.Urgencia;

public interface SolicitacaoRepository extends MongoRepository<Solicitacao, String>, SolicitacaoBuscaOperacoes {

    List<Solicitacao> findBySituacaoAndUrgenciaAndDeletadoEmIsNullOrderByDataCadastroDesc(SituacaoSolicitacao situacao, Urgencia urgencia,
            Pageable pageable);

    List<Solicitacao> findByReceptorIdAndSituacaoAndDeletadoEmIsNull(String receptorId, SituacaoSolicitacao situacao);

    List<Solicitacao> findBySituacaoAndCategoriaIdAndDeletadoEmIsNull(SituacaoSolicitacao situacao, String categoriaId);

    List<Solicitacao> findByReceptorIdAndSituacaoInAndDeletadoEmIsNullOrderByAtualizadaEmDesc(String receptorId,
            Collection<SituacaoSolicitacao> situacoes);

    List<Solicitacao> findByReceptorIdAndDeletadoEmIsNotNullOrderByDeletadoEmDesc(String receptorId);
}
