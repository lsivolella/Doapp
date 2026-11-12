package br.pucminas.doapp.repository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.SituacaoDoacao;

public interface DoacaoRepository extends MongoRepository<Doacao, String>, DoacaoReservaOperacoes {

    /** Usado para achar o rascunho do usuário (há no máximo um). */
    Optional<Doacao> findFirstByDoadorIdAndSituacao(String doadorId, SituacaoDoacao situacao);

    /** Usado pela expiração: doações numa situação com prazo vencido. */
    List<Doacao> findBySituacaoAndExpiraEmBefore(SituacaoDoacao situacao, Instant agora);

    /** Candidatas a combinar com um pedido da mesma categoria. */
    List<Doacao> findBySituacaoAndCategoriaId(SituacaoDoacao situacao, String categoriaId);

    /** Doações numa das situações, da mais recente para a mais antiga. */
    List<Doacao> findBySituacaoInOrderByPublicadaEmDesc(Collection<SituacaoDoacao> situacoes, Pageable pageable);

    List<Doacao> findByDoadorIdAndSituacaoInOrderByAtualizadaEmDesc(String doadorId, Collection<SituacaoDoacao> situacoes);
}
