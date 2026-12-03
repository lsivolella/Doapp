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
import br.pucminas.doapp.dto.ReservaResposta;
import br.pucminas.doapp.exception.ConflitoException;
import br.pucminas.doapp.exception.RecursoNaoEncontradoException;
import br.pucminas.doapp.model.Combinacao;
import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.Reserva;
import br.pucminas.doapp.model.SituacaoCombinacao;
import br.pucminas.doapp.model.SituacaoSolicitacao;
import br.pucminas.doapp.model.Solicitacao;
import br.pucminas.doapp.repository.CombinacaoRepository;
import br.pucminas.doapp.repository.DoacaoRepository;
import br.pucminas.doapp.repository.ReservaRepository;
import br.pucminas.doapp.repository.SolicitacaoRepository;

@Service
public class CombinacaoService {

    private static final Comparator<CombinacaoResposta> PRIORIDADE = Comparator
            .comparing((CombinacaoResposta sugestao) -> sugestao.pedido().urgencia(), Comparator.reverseOrder())
            .thenComparing(CombinacaoResposta::dataGeracao, Comparator.reverseOrder());

    private final CombinacaoRepository combinacoes;
    private final SolicitacaoRepository solicitacoes;
    private final DoacaoRepository doacoes;
    private final CategoriaService categorias;
    private final RegrasCombinacao regras;
    private final ControleAcessoService acesso;
    private final ReservaRepository reservas;
    private final ReservaService reservaService;

    public CombinacaoService(CombinacaoRepository combinacoes, SolicitacaoRepository solicitacoes,
            DoacaoRepository doacoes, CategoriaService categorias, RegrasCombinacao regras,
            ControleAcessoService acesso, ReservaRepository reservas, ReservaService reservaService) {
        this.combinacoes = combinacoes;
        this.solicitacoes = solicitacoes;
        this.doacoes = doacoes;
        this.categorias = categorias;
        this.regras = regras;
        this.acesso = acesso;
        this.reservas = reservas;
        this.reservaService = reservaService;
    }

    public List<CombinacaoResposta> listar(String solicitacaoId) {
        Map<String, Solicitacao> pedidos = solicitacoes
                .findByReceptorIdAndSituacaoAndDeletadoEmIsNull(acesso.idUsuarioAtual(), SituacaoSolicitacao.ABERTA).stream()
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
                    return doacao != null && !doacao.estaExcluida() && regras.compativeis(doacao, pedidos.get(combinacao.getSolicitacaoId()));
                })
                .map(combinacao -> CombinacaoResposta.de(combinacao, pedidos.get(combinacao.getSolicitacaoId()),
                        resposta(doacoesPorId.get(combinacao.getDoacaoId()))))
                .sorted(PRIORIDADE)
                .toList();
    }

    public ReservaResposta aceitar(String id) {
        Combinacao combinacao = semRespostaDoUsuario(id);
        ReservaResposta reserva = pedirSeAindaNaoPediu(combinacao.getDoacaoId());
        combinacao.aceitar();
        combinacoes.save(combinacao);
        return reserva;
    }

    public void recusar(String id) {
        Combinacao combinacao = semRespostaDoUsuario(id);
        combinacao.recusar();
        combinacoes.save(combinacao);
    }

    private ReservaResposta pedirSeAindaNaoPediu(String doacaoId) {
        return reservas.findByDoacaoIdAndReceptorId(doacaoId, acesso.idUsuarioAtual())
                .filter(Reserva::estaAtiva)
                .map(reserva -> reservaService.buscar(reserva.getId()))
                .orElseGet(() -> reservaService.pedir(doacaoId));
    }

    private Combinacao semRespostaDoUsuario(String id) {
        Combinacao combinacao = combinacoes.findById(id).orElseThrow(CombinacaoService::sugestaoNaoEncontrada);
        String usuarioId = acesso.idUsuarioAtual();
        boolean ehDoUsuario = solicitacoes.findById(combinacao.getSolicitacaoId())
                .filter(pedido -> usuarioId.equals(pedido.getReceptorId()))
                .isPresent();
        if (!ehDoUsuario) {
            throw sugestaoNaoEncontrada();
        }
        if (!combinacao.ehSugerida()) {
            throw new ConflitoException("Você já respondeu a esta sugestão.");
        }
        return combinacao;
    }

    private static RecursoNaoEncontradoException sugestaoNaoEncontrada() {
        return new RecursoNaoEncontradoException("Sugestão não encontrada.");
    }

    private DoacaoResposta resposta(Doacao doacao) {
        CategoriaResposta categoria = categorias.procurar(doacao.getCategoriaId())
                .map(CategoriaResposta::de)
                .orElse(null);
        return DoacaoResposta.de(doacao, categoria);
    }
}
