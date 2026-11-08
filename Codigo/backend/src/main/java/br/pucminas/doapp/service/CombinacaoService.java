package br.pucminas.doapp.service;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import br.pucminas.doapp.dto.CategoriaResposta;
import br.pucminas.doapp.dto.CombinacaoResposta;
import br.pucminas.doapp.dto.DoacaoResposta;
import br.pucminas.doapp.model.Combinacao;
import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.SituacaoCombinacao;
import br.pucminas.doapp.model.SituacaoSolicitacao;
import br.pucminas.doapp.model.Solicitacao;
import br.pucminas.doapp.repository.CombinacaoRepository;
import br.pucminas.doapp.repository.DoacaoRepository;
import br.pucminas.doapp.repository.SolicitacaoRepository;

/** Sugestões de doações para o receptor logado, que só ele vê. */
@Service
public class CombinacaoService {

    /** Urgentes primeiro (o enum vai de BAIXA a ALTA) e, em cada urgência, as sugestões mais recentes. */
    private static final Comparator<CombinacaoResposta> PRIORIDADE = Comparator
            .comparing((CombinacaoResposta sugestao) -> sugestao.pedido().urgencia(), Comparator.reverseOrder())
            .thenComparing(CombinacaoResposta::dataGeracao, Comparator.reverseOrder());

    private final CombinacaoRepository combinacoes;
    private final SolicitacaoRepository solicitacoes;
    private final DoacaoRepository doacoes;
    private final CategoriaService categorias;
    private final RegrasCombinacao regras;
    private final ControleAcessoService acesso;

    public CombinacaoService(CombinacaoRepository combinacoes, SolicitacaoRepository solicitacoes,
            DoacaoRepository doacoes, CategoriaService categorias, RegrasCombinacao regras,
            ControleAcessoService acesso) {
        this.combinacoes = combinacoes;
        this.solicitacoes = solicitacoes;
        this.doacoes = doacoes;
        this.categorias = categorias;
        this.regras = regras;
        this.acesso = acesso;
    }

    /**
     * Sugestões ainda sem resposta dos pedidos abertos do usuário; {@code solicitacaoId} restringe a um deles.
     * A compatibilidade é conferida de novo porque a doação pode ter sido reservada e o pedido, editado.
     */
    public List<CombinacaoResposta> listar(String solicitacaoId) {
        Map<String, Solicitacao> pedidos = solicitacoes
                .findByReceptorIdAndSituacao(acesso.idUsuarioAtual(), SituacaoSolicitacao.ABERTA).stream()
                .filter(pedido -> solicitacaoId == null || solicitacaoId.equals(pedido.getId()))
                .collect(Collectors.toMap(Solicitacao::getId, Function.identity()));
        if (pedidos.isEmpty()) {
            return List.of();
        }

        List<Combinacao> sugeridas = combinacoes.findBySolicitacaoIdInAndSituacao(pedidos.keySet(), SituacaoCombinacao.SUGERIDA);
        Map<String, Doacao> doacoesPorId = doacoes.findAllById(sugeridas.stream().map(Combinacao::getDoacaoId).toList())
                .stream()
                .collect(Collectors.toMap(Doacao::getId, Function.identity()));

        return sugeridas.stream()
                .filter(combinacao -> {
                    Doacao doacao = doacoesPorId.get(combinacao.getDoacaoId());
                    return doacao != null && regras.compativeis(doacao, pedidos.get(combinacao.getSolicitacaoId()));
                })
                .map(combinacao -> CombinacaoResposta.de(combinacao, pedidos.get(combinacao.getSolicitacaoId()),
                        resposta(doacoesPorId.get(combinacao.getDoacaoId()))))
                .sorted(PRIORIDADE)
                .toList();
    }

    private DoacaoResposta resposta(Doacao doacao) {
        CategoriaResposta categoria = categorias.procurar(doacao.getCategoriaId())
                .map(CategoriaResposta::de)
                .orElse(null);
        return DoacaoResposta.de(doacao, categoria);
    }
}
