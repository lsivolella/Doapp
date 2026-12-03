package br.pucminas.doapp.service;

import java.time.Clock;
import java.time.Instant;
import java.util.Collection;
import java.util.EnumSet;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import br.pucminas.doapp.config.DoacaoProperties;
import br.pucminas.doapp.dto.CategoriaResposta;
import br.pucminas.doapp.dto.DoacaoRascunhoRequisicao;
import br.pucminas.doapp.dto.DoacaoResposta;
import br.pucminas.doapp.dto.FotoResposta;
import br.pucminas.doapp.dto.ReservaResumo;
import br.pucminas.doapp.exception.ConflitoException;
import br.pucminas.doapp.exception.DadosInvalidosException;
import br.pucminas.doapp.exception.RecursoNaoEncontradoException;
import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.Foto;
import br.pucminas.doapp.model.Reserva;
import br.pucminas.doapp.model.SituacaoDoacao;
import br.pucminas.doapp.model.SituacaoReserva;
import br.pucminas.doapp.model.Usuario;
import br.pucminas.doapp.repository.DoacaoFiltro;
import br.pucminas.doapp.repository.DoacaoRepository;
import br.pucminas.doapp.repository.ReservaRepository;
import br.pucminas.doapp.repository.UsuarioRepository;
import br.pucminas.doapp.service.fotos.ArmazenamentoFotos;

@Service
public class DoacaoService {

    private final DoacaoRepository repository;
    private final ReservaRepository reservas;
    private final GeradorCombinacoes combinacoes;
    private final RegrasDoacao regras;
    private final CategoriaService categorias;
    private final ArmazenamentoFotos armazenamento;
    private final ControleAcessoService acesso;
    private final DoacaoProperties doacoes;
    private final Clock relogio;
    private final UsuarioRepository usuarios;
    private final NotificacaoService notificacoes;

    public DoacaoService(DoacaoRepository repository, ReservaRepository reservas, GeradorCombinacoes combinacoes,
            RegrasDoacao regras, CategoriaService categorias, ArmazenamentoFotos armazenamento, ControleAcessoService acesso, DoacaoProperties doacoes, Clock relogio, UsuarioRepository usuarios,
            NotificacaoService notificacoes) {
        this.repository = repository;
        this.reservas = reservas;
        this.combinacoes = combinacoes;
        this.regras = regras;
        this.categorias = categorias;
        this.armazenamento = armazenamento;
        this.acesso = acesso;
        this.doacoes = doacoes;
        this.relogio = relogio;
        this.usuarios = usuarios;
        this.notificacoes = notificacoes;
    }

    public Optional<DoacaoResposta> buscarRascunho() {
        return repository.findFirstByDoadorIdAndSituacao(acesso.idUsuarioAtual(), SituacaoDoacao.RASCUNHO)
                .map(this::resposta);
    }

    public DoacaoResposta criarRascunho(DoacaoRascunhoRequisicao dados) {
        String doadorId = acesso.idUsuarioAtual();
        if (repository.findFirstByDoadorIdAndSituacao(doadorId, SituacaoDoacao.RASCUNHO).isPresent()) {
            throw new ConflitoException("Você já tem um rascunho. Continue de onde parou ou descarte-o para começar outro.");
        }
        var doacao = new Doacao(doadorId, agora());
        regras.aplicarRascunho(doacao, dados);
        return resposta(repository.save(doacao));
    }

    public DoacaoResposta atualizar(String id, DoacaoRascunhoRequisicao dados) {
        Doacao doacao = editavelDoUsuario(id);
        regras.aplicarRascunho(doacao, dados);
        if (!doacao.ehRascunho()) {
            regras.validarPublicacao(doacao);
        }
        doacao.registrarAlteracao(agora());
        return paraDono(repository.save(doacao));
    }

    public DoacaoResposta cancelar(String id) {
        Doacao doacao = repository.findById(id).orElseThrow(DoacaoService::naoEncontrada);
        acesso.garantirDono(doacao.getDoadorId());
        if (!doacao.ehDisponivel() || doacao.estaExcluida()) {
            throw new ConflitoException("Só dá para cancelar uma doação disponível. Se ela está reservada, desfaça a reserva antes.");
        }

        Instant agora = agora();
        doacao.cancelar(agora);
        Doacao cancelada = repository.save(doacao);
        List<Reserva> pendentes = reservas.findByDoacaoIdAndSituacaoInOrderByCriadaEmAsc(
                doacao.getId(), EnumSet.of(SituacaoReserva.PENDENTE));
        pendentes.forEach(pendente -> pendente.encerrar(agora));
        reservas.saveAll(pendentes);
        pendentes.forEach(pendente -> notificacoes.avisarSobreDoacao(pendente.getReceptorId(), cancelada,
                "“%s” não está mais disponível", "Quem doou cancelou a doação.", "/reservas/" + pendente.getId()));
        return paraDono(cancelada);
    }

    public DoacaoResposta excluir(String id) {
        Doacao doacao = repository.findById(id).orElseThrow(DoacaoService::naoEncontrada);
        acesso.garantirDono(doacao.getDoadorId());
        if (doacao.ehRascunho()) {
            throw new ConflitoException("Isto ainda é um rascunho. Descarte-o em vez de excluir.");
        }
        if (doacao.getSituacao() == SituacaoDoacao.RESERVADA) {
            throw new ConflitoException("Esta doação está reservada. Desfaça a reserva antes de excluir.");
        }
        if (doacao.estaExcluida()) {
            return paraDono(doacao);
        }

        Instant agora = agora();
        doacao.excluir(agora);
        Doacao excluida = repository.save(doacao);
        if (excluida.ehDisponivel()) {
            List<Reserva> pendentes = reservas.findByDoacaoIdAndSituacaoInOrderByCriadaEmAsc(
                    excluida.getId(), EnumSet.of(SituacaoReserva.PENDENTE));
            pendentes.forEach(pendente -> pendente.encerrar(agora));
            reservas.saveAll(pendentes);
            pendentes.forEach(pendente -> notificacoes.avisarSobreDoacao(pendente.getReceptorId(), excluida,
                    "“%s” não está mais disponível", "Quem doou excluiu a doação.", "/reservas/" + pendente.getId()));
        }
        return paraDono(excluida);
    }

    public DoacaoResposta reativar(String id) {
        Doacao doacao = repository.findById(id).orElseThrow(DoacaoService::naoEncontrada);
        acesso.garantirDono(doacao.getDoadorId());
        if (!doacao.estaExcluida()) {
            return paraDono(doacao);
        }
        doacao.reativar(agora());
        Doacao reativada = repository.save(doacao);
        if (reativada.ehDisponivel()) {
            combinacoes.paraDoacao(reativada);
        }
        return paraDono(reativada);
    }

    public List<DoacaoResposta> listarExcluidas() {
        return repository.findByDoadorIdAndDeletadoEmIsNotNullOrderByDeletadoEmDesc(acesso.idUsuarioAtual())
                .stream()
                .map(this::paraDono)
                .toList();
    }

    public void descartarRascunho(String id) {
        Doacao doacao = rascunhoDoUsuario(id);
        repository.delete(doacao);
        armazenamento.removerTodas(doacao.getId());
    }

    public FotoResposta adicionarFoto(String id, MultipartFile arquivo) {
        Doacao doacao = editavelDoUsuario(id);
        int maximo = doacoes.fotos().maximo();
        if (doacao.getFotos().size() >= maximo) {
            throw new DadosInvalidosException("fotos", "Você já adicionou o máximo de %d fotos.".formatted(maximo));
        }

        Foto foto = armazenamento.salvar(doacao.getId(), arquivo);
        doacao.adicionarFoto(foto);
        doacao.registrarAlteracao(agora());
        try {
            repository.save(doacao);
        } catch (RuntimeException e) {
            armazenamento.remover(doacao.getId(), foto.arquivo());
            throw e;
        }
        return FotoResposta.de(doacao.getId(), foto);
    }

    public void removerFoto(String id, String fotoId) {
        Doacao doacao = editavelDoUsuario(id);
        if (doacao.buscarFoto(fotoId) == null) {
            throw new RecursoNaoEncontradoException("Foto não encontrada.");
        }
        if (!doacao.ehRascunho() && doacao.getFotos().size() <= doacoes.fotos().minimo()) {
            throw new DadosInvalidosException("fotos", "A doação precisa de pelo menos uma foto.");
        }
        Foto foto = doacao.removerFoto(fotoId);
        doacao.registrarAlteracao(agora());
        repository.save(doacao);
        armazenamento.remover(doacao.getId(), foto.arquivo());
    }

    public DoacaoResposta publicar(String id) {
        Doacao doacao = rascunhoDoUsuario(id);
        regras.validarPublicacao(doacao);
        doacao.publicar(agora(), doacoes.prazoDisponivel());
        Doacao publicada = repository.save(doacao);
        combinacoes.paraDoacao(publicada);
        return resposta(publicada);
    }

    public List<DoacaoResposta> listar(int limite) {
        return comSelos(repository.findBySituacaoInAndDeletadoEmIsNullOrderByPublicadaEmDesc(
                Set.of(SituacaoDoacao.DISPONIVEL, SituacaoDoacao.RESERVADA), PageRequest.of(0, limite)));
    }

    public List<DoacaoResposta> buscar(DoacaoFiltro filtro, int limite) {
        return comSelos(repository.buscar(filtro, limite));
    }

    public List<DoacaoResposta> listarMinhas(Collection<SituacaoDoacao> situacoes) {
        return repository.findByDoadorIdAndSituacaoInAndDeletadoEmIsNullOrderByAtualizadaEmDesc(acesso.idUsuarioAtual(), situacoes)
                .stream()
                .map(this::paraDono)
                .toList();
    }

    public List<DoacaoResposta> listarMinhas() {
        return listarMinhas(EnumSet.allOf(SituacaoDoacao.class));
    }

    public DoacaoResposta buscar(String id) {
        Doacao doacao = repository.findById(id).orElseThrow(DoacaoService::naoEncontrada);
        if ((doacao.ehRascunho() || doacao.estaExcluida()) && !acesso.ehDono(doacao.getDoadorId())) {
            throw naoEncontrada();
        }
        var doador = usuarios.findById(doacao.getDoadorId());
        var resposta = resposta(doacao).comDoador(doador.map(Usuario::nomePublico).orElse(null),
                doador.map(Usuario::instituicaoVerificada).orElse(false));
        return paraUsuario(doacao, resposta);
    }

    private List<DoacaoResposta> comSelos(List<Doacao> lista) {
        Set<String> doadores = lista.stream().map(Doacao::getDoadorId).collect(Collectors.toSet());
        Set<String> verificados = new HashSet<>();
        usuarios.findAllById(doadores).forEach(usuario -> {
            if (usuario.instituicaoVerificada()) {
                verificados.add(usuario.getId());
            }
        });
        // Marca as doações de quem está olhando, para a tela não recomendar a própria doação
        // em "Também perto de você" (achado do teste de usabilidade, #32).
        String usuarioId = acesso.idUsuarioOuVisitante().orElse(null);
        return lista.stream()
                .map(doacao -> {
                    var resposta = resposta(doacao).comSelo(verificados.contains(doacao.getDoadorId()));
                    return doacao.getDoadorId().equals(usuarioId) ? resposta.paraUsuario(true, null, null) : resposta;
                })
                .toList();
    }

    private DoacaoResposta paraUsuario(Doacao doacao, DoacaoResposta resposta) {
        return acesso.idUsuarioOuVisitante().map(usuarioId -> {
            if (usuarioId.equals(doacao.getDoadorId())) {
                int pendentes = (int) reservas.countByDoacaoIdAndSituacao(doacao.getId(), SituacaoReserva.PENDENTE);
                return resposta.paraUsuario(true, null, pendentes);
            }
            ReservaResumo meuPedido = reservas.findByDoacaoIdAndReceptorId(doacao.getId(), usuarioId)
                    .map(ReservaResumo::de)
                    .orElse(null);
            return resposta.paraUsuario(false, meuPedido, null);
        }).orElse(resposta);
    }

    private DoacaoResposta paraDono(Doacao doacao) {
        Integer pendentes = doacao.ehDisponivel()
                ? (int) reservas.countByDoacaoIdAndSituacao(doacao.getId(), SituacaoReserva.PENDENTE)
                : null;
        return resposta(doacao).paraUsuario(true, null, pendentes);
    }

    private Doacao editavelDoUsuario(String id) {
        Doacao doacao = repository.findById(id).orElseThrow(DoacaoService::naoEncontrada);
        acesso.garantirDono(doacao.getDoadorId());
        if (doacao.estaExcluida()) {
            throw new ConflitoException("Esta doação foi excluída. Reative-a para editar.");
        }
        if (!doacao.ehRascunho() && !doacao.ehDisponivel()) {
            throw new ConflitoException("Só dá para editar uma doação disponível.");
        }
        return doacao;
    }

    private Doacao rascunhoDoUsuario(String id) {
        Doacao doacao = repository.findById(id).orElseThrow(DoacaoService::naoEncontrada);
        acesso.garantirDono(doacao.getDoadorId());
        if (!doacao.ehRascunho()) {
            throw new ConflitoException("Esta doação já foi publicada e não pode mais ser alterada.");
        }
        return doacao;
    }

    private DoacaoResposta resposta(Doacao doacao) {
        CategoriaResposta categoria = categorias.procurar(doacao.getCategoriaId())
                .map(CategoriaResposta::de)
                .orElse(null);
        return DoacaoResposta.de(doacao, categoria);
    }

    private Instant agora() {
        return Instant.now(relogio);
    }

    private static RecursoNaoEncontradoException naoEncontrada() {
        return new RecursoNaoEncontradoException("Doação não encontrada.");
    }
}
