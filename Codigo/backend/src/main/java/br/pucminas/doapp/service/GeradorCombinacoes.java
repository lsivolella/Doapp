package br.pucminas.doapp.service;

import java.time.Clock;
import java.time.Instant;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;

import br.pucminas.doapp.model.Combinacao;
import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.SituacaoDoacao;
import br.pucminas.doapp.model.SituacaoSolicitacao;
import br.pucminas.doapp.model.Solicitacao;
import br.pucminas.doapp.repository.CombinacaoRepository;
import br.pucminas.doapp.repository.DoacaoRepository;
import br.pucminas.doapp.repository.SolicitacaoRepository;

/**
 * Gera as combinações quando uma doação é publicada ou um pedido é criado ou editado (RF04), e avisa quem fez o
 * pedido sobre as sugestões novas (RF05).
 *
 * <p>A sugestão é um extra: se o banco falhar aqui, o erro fica no log e a publicação segue normalmente.
 */
@Service
public class GeradorCombinacoes {

    private static final Logger log = LoggerFactory.getLogger(GeradorCombinacoes.class);

    private final CombinacaoRepository combinacoes;
    private final DoacaoRepository doacoes;
    private final SolicitacaoRepository solicitacoes;
    private final RegrasCombinacao regras;
    private final NotificacaoService notificacoes;
    private final Clock relogio;

    public GeradorCombinacoes(CombinacaoRepository combinacoes, DoacaoRepository doacoes,
            SolicitacaoRepository solicitacoes, RegrasCombinacao regras, NotificacaoService notificacoes,
            Clock relogio) {
        this.combinacoes = combinacoes;
        this.doacoes = doacoes;
        this.solicitacoes = solicitacoes;
        this.regras = regras;
        this.notificacoes = notificacoes;
        this.relogio = relogio;
    }

    /** Sugere a doação recém-publicada aos pedidos abertos compatíveis e avisa quem fez cada um. */
    public void paraDoacao(Doacao doacao) {
        try {
            List<Solicitacao> candidatos = solicitacoes.findBySituacaoAndCategoriaId(
                    SituacaoSolicitacao.ABERTA, doacao.getCategoriaId());
            Instant agora = Instant.now(relogio);
            candidatos.stream()
                    .filter(solicitacao -> regras.compativeis(doacao, solicitacao))
                    .filter(solicitacao -> criarSeNova(doacao, solicitacao, agora))
                    .forEach(solicitacao -> notificacoes.avisarCombinacoes(solicitacao, List.of(doacao)));
        } catch (DataAccessException e) {
            log.warn("Não foi possível gerar combinações para a doação {}", doacao.getId(), e);
        }
    }

    /** Sugere ao pedido as doações disponíveis compatíveis, com um aviso só para todas as novas. */
    public void paraSolicitacao(Solicitacao solicitacao) {
        try {
            List<Doacao> candidatas = doacoes.findBySituacaoAndCategoriaId(
                    SituacaoDoacao.DISPONIVEL, solicitacao.getCategoriaId());
            Instant agora = Instant.now(relogio);
            List<Doacao> novas = candidatas.stream()
                    .filter(doacao -> regras.compativeis(doacao, solicitacao))
                    .filter(doacao -> criarSeNova(doacao, solicitacao, agora))
                    .toList();
            notificacoes.avisarCombinacoes(solicitacao, novas);
        } catch (DataAccessException e) {
            log.warn("Não foi possível gerar combinações para o pedido {}", solicitacao.getId(), e);
        }
    }

    /** Só a combinação criada agora gera aviso. */
    private boolean criarSeNova(Doacao doacao, Solicitacao solicitacao, Instant agora) {
        if (combinacoes.existsByDoacaoIdAndSolicitacaoId(doacao.getId(), solicitacao.getId())) {
            return false;
        }
        try {
            combinacoes.save(new Combinacao(doacao.getId(), solicitacao.getId(), agora));
            return true;
        } catch (DuplicateKeyException e) {
            log.debug("Combinação já criada por outra requisição: {} e {}", doacao.getId(), solicitacao.getId());
            return false;
        }
    }
}
