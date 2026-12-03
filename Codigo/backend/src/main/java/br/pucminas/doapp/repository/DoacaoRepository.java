package br.pucminas.doapp.repository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.SituacaoDoacao;

public interface DoacaoRepository extends MongoRepository<Doacao, String>, DoacaoReservaOperacoes, DoacaoBuscaOperacoes {

    Optional<Doacao> findFirstByDoadorIdAndSituacao(String doadorId, SituacaoDoacao situacao);

    List<Doacao> findBySituacaoAndExpiraEmBefore(SituacaoDoacao situacao, Instant agora);

    List<Doacao> findBySituacaoAndCategoriaIdAndDeletadoEmIsNull(SituacaoDoacao situacao, String categoriaId);

    List<Doacao> findBySituacaoInAndDeletadoEmIsNullOrderByPublicadaEmDesc(Collection<SituacaoDoacao> situacoes, Pageable pageable);

    List<Doacao> findByDoadorIdAndSituacaoInAndDeletadoEmIsNullOrderByAtualizadaEmDesc(String doadorId, Collection<SituacaoDoacao> situacoes);

    List<Doacao> findByDoadorIdAndDeletadoEmIsNotNullOrderByDeletadoEmDesc(String doadorId);
}
