package br.pucminas.doapp.service;

import java.time.Clock;
import java.time.Instant;

import org.springframework.stereotype.Service;

import br.pucminas.doapp.dto.CategoriaResposta;
import br.pucminas.doapp.dto.SolicitacaoRequisicao;
import br.pucminas.doapp.dto.SolicitacaoResposta;
import br.pucminas.doapp.exception.ConflitoException;
import br.pucminas.doapp.exception.NaoAutenticadoException;
import br.pucminas.doapp.exception.RecursoNaoEncontradoException;
import br.pucminas.doapp.model.Solicitacao;
import br.pucminas.doapp.repository.SolicitacaoRepository;

/**
 * Cadastro de solicitações (pedidos): cadastrar, ver, editar e cancelar.
 * Qualquer pessoa vê um pedido; só quem o criou pode editá-lo ou cancelá-lo, e só enquanto estiver aberto.
 */
@Service
public class SolicitacaoService {

    private final SolicitacaoRepository repository;
    private final RegrasSolicitacao regras;
    private final CategoriaService categorias;
    private final ControleAcessoService acesso;
    private final Clock relogio;

    public SolicitacaoService(SolicitacaoRepository repository, RegrasSolicitacao regras, CategoriaService categorias,
            ControleAcessoService acesso, Clock relogio) {
        this.repository = repository;
        this.regras = regras;
        this.categorias = categorias;
        this.acesso = acesso;
        this.relogio = relogio;
    }

    public SolicitacaoResposta cadastrar(SolicitacaoRequisicao dados) {
        var solicitacao = new Solicitacao(acesso.idUsuarioAtual(), agora());
        regras.aplicar(solicitacao, dados);
        return resposta(repository.save(solicitacao));
    }

    /** Pedido de qualquer pessoa, sem login. */
    public SolicitacaoResposta buscar(String id) {
        return resposta(encontrar(id));
    }

    public SolicitacaoResposta editar(String id, SolicitacaoRequisicao dados) {
        Solicitacao solicitacao = abertaDoUsuario(id);
        regras.aplicar(solicitacao, dados);
        solicitacao.registrarAlteracao(agora());
        return resposta(repository.save(solicitacao));
    }

    public SolicitacaoResposta cancelar(String id) {
        Solicitacao solicitacao = abertaDoUsuario(id);
        solicitacao.cancelar(agora());
        return resposta(repository.save(solicitacao));
    }

    private Solicitacao abertaDoUsuario(String id) {
        Solicitacao solicitacao = encontrar(id);
        acesso.garantirDono(solicitacao.getReceptorId());
        if (!solicitacao.ehAberta()) {
            throw new ConflitoException("Este pedido já foi encerrado e não pode mais ser alterado.");
        }
        return solicitacao;
    }

    private Solicitacao encontrar(String id) {
        return repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Pedido não encontrado."));
    }

    private SolicitacaoResposta resposta(Solicitacao solicitacao) {
        CategoriaResposta categoria = categorias.procurar(solicitacao.getCategoriaId())
                .map(CategoriaResposta::de)
                .orElse(null);
        return SolicitacaoResposta.de(solicitacao, categoria, ehDono(solicitacao));
    }

    /** Quem não está logado só vê o pedido; para essa pessoa, {@code souDono} é sempre falso. */
    private boolean ehDono(Solicitacao solicitacao) {
        try {
            return acesso.ehDono(solicitacao.getReceptorId());
        } catch (NaoAutenticadoException e) {
            return false;
        }
    }

    private Instant agora() {
        return Instant.now(relogio);
    }
}
