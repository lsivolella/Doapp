package br.pucminas.doapp.repository;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import br.pucminas.doapp.model.Solicitacao;
import br.pucminas.doapp.model.SituacaoSolicitacao;

public interface SolicitacaoRepository extends MongoRepository<Solicitacao, String> {

    /** Pedidos abertos, urgentes primeiro, depois mais recentes. */
    List<Solicitacao> findBySituacaoOrderByUrgenciaDescDataCadastroDesc(SituacaoSolicitacao situacao, Pageable pageable);
}
