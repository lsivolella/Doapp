package br.pucminas.doapp.service;

import java.time.Clock;
import java.time.Instant;
import java.util.List;

import org.springframework.dao.DuplicateKeyException;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import br.pucminas.doapp.dto.ConversaRequisicao;
import br.pucminas.doapp.dto.ConversaResposta;
import br.pucminas.doapp.dto.ConversaResposta.Item;
import br.pucminas.doapp.dto.ConversaResposta.TipoItem;
import br.pucminas.doapp.dto.ConversaResposta.Ultima;
import br.pucminas.doapp.dto.FotoResposta;
import br.pucminas.doapp.dto.MensagemRequisicao;
import br.pucminas.doapp.dto.MensagemResposta;
import br.pucminas.doapp.dto.NaoLidasResposta;
import br.pucminas.doapp.dto.ReservaResumo;
import br.pucminas.doapp.exception.ConflitoException;
import br.pucminas.doapp.exception.DadosInvalidosException;
import br.pucminas.doapp.exception.RecursoNaoEncontradoException;
import br.pucminas.doapp.model.Conversa;
import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.Mensagem;
import br.pucminas.doapp.model.Reserva;
import br.pucminas.doapp.model.SituacaoReserva;
import br.pucminas.doapp.model.Solicitacao;
import br.pucminas.doapp.model.Usuario;
import br.pucminas.doapp.repository.ConversaRepository;
import br.pucminas.doapp.repository.DoacaoRepository;
import br.pucminas.doapp.repository.MensagemRepository;
import br.pucminas.doapp.repository.ReservaRepository;
import br.pucminas.doapp.repository.SolicitacaoRepository;
import br.pucminas.doapp.repository.UsuarioRepository;

/**
 * Bate-papo entre o dono de um item e quem se interessou por ele. A conversa começa a partir de uma doação, de um
 * pedido (solicitação) ou de um pedido de reserva, e só os dois participantes a enxergam: para os demais, ela não existe.
 *
 * <p>O front-end busca as mensagens novas de tempos em tempos (consulta periódica), sem conexão em tempo real.
 */
@Service
public class ConversaService {

    /** Limite de caracteres de uma mensagem. */
    static final int TAMANHO_MAXIMO = 1000;

    /** Quantas mensagens a conversa traz ao abrir: as mais recentes. */
    static final int MENSAGENS_AO_ABRIR = 100;

    private final ConversaRepository conversas;
    private final MensagemRepository mensagens;
    private final DoacaoRepository doacoes;
    private final SolicitacaoRepository solicitacoes;
    private final ReservaRepository reservas;
    private final UsuarioRepository usuarios;
    private final ControleAcessoService acesso;
    private final Clock relogio;

    public ConversaService(ConversaRepository conversas, MensagemRepository mensagens, DoacaoRepository doacoes,
            SolicitacaoRepository solicitacoes, ReservaRepository reservas, UsuarioRepository usuarios,
            ControleAcessoService acesso, Clock relogio) {
        this.conversas = conversas;
        this.mensagens = mensagens;
        this.doacoes = doacoes;
        this.solicitacoes = solicitacoes;
        this.reservas = reservas;
        this.usuarios = usuarios;
        this.acesso = acesso;
        this.relogio = relogio;
    }

    /** Resultado de {@link #iniciar}: {@code nova} diz se a conversa foi criada agora ou já existia. */
    public record ConversaIniciada(ConversaResposta conversa, boolean nova) {
    }

    /** Começa a conversa sobre o item, ou devolve a que já existe entre as duas pessoas. */
    public ConversaIniciada iniciar(ConversaRequisicao dados) {
        String usuarioId = acesso.idUsuarioAtual();
        int informados = (dados.doacaoId() != null ? 1 : 0) + (dados.solicitacaoId() != null ? 1 : 0)
                + (dados.reservaId() != null ? 1 : 0);
        if (informados != 1) {
            throw new DadosInvalidosException("item", "Escolha a doação ou o pedido sobre o qual quer conversar.");
        }
        if (dados.reservaId() != null) {
            return iniciarPelaReserva(dados.reservaId(), usuarioId);
        }
        if (dados.doacaoId() != null) {
            return iniciarPelaDoacao(dados.doacaoId(), usuarioId);
        }
        return iniciarPelaSolicitacao(dados.solicitacaoId(), usuarioId);
    }

    /** Conversas do usuário logado que já têm mensagens, das mais recentes para as mais antigas. */
    public List<ConversaResposta> listar() {
        String usuarioId = acesso.idUsuarioAtual();
        return conversas.findByParticipantesOrderByAtualizadaEmDesc(usuarioId).stream()
                .filter(conversa -> conversa.getUltimaMensagem() != null)
                .map(conversa -> resposta(conversa, usuarioId))
                .toList();
    }

    public ConversaResposta buscar(String id) {
        String usuarioId = acesso.idUsuarioAtual();
        return resposta(encontrar(id, usuarioId), usuarioId);
    }

    /**
     * Mensagens da conversa em ordem de envio. Sem {@code desde}, as {@value #MENSAGENS_AO_ABRIR} mais recentes; com
     * ele, só as enviadas a partir desse instante (a consulta periódica do front-end).
     */
    public List<MensagemResposta> mensagens(String id, Instant desde) {
        String usuarioId = acesso.idUsuarioAtual();
        Conversa conversa = encontrar(id, usuarioId);
        List<Mensagem> encontradas = desde == null
                ? mensagens.findByConversaIdOrderByEnviadaEmDesc(conversa.getId(), PageRequest.of(0, MENSAGENS_AO_ABRIR))
                        .reversed()
                : mensagens.findByConversaIdAndEnviadaEmGreaterThanEqualOrderByEnviadaEmAsc(conversa.getId(), desde);
        return encontradas.stream().map(mensagem -> MensagemResposta.de(mensagem, usuarioId)).toList();
    }

    public MensagemResposta enviar(String id, MensagemRequisicao dados) {
        String usuarioId = acesso.idUsuarioAtual();
        Conversa conversa = encontrar(id, usuarioId);
        String conteudo = dados.conteudo() == null ? "" : dados.conteudo().strip();
        if (conteudo.isEmpty()) {
            throw new DadosInvalidosException("conteudo", "Escreva uma mensagem.");
        }
        if (conteudo.length() > TAMANHO_MAXIMO) {
            throw new DadosInvalidosException("conteudo", "Use no máximo " + TAMANHO_MAXIMO + " caracteres.");
        }

        Mensagem mensagem = mensagens.save(new Mensagem(conversa.getId(), usuarioId, conteudo, agora()));
        conversa.registrar(mensagem);
        conversas.save(conversa);
        return MensagemResposta.de(mensagem, usuarioId);
    }

    /** Marca como lidas as mensagens que a outra pessoa enviou. */
    public void marcarComoLidas(String id) {
        String usuarioId = acesso.idUsuarioAtual();
        Conversa conversa = encontrar(id, usuarioId);
        mensagens.marcarComoLidas(conversa.getId(), usuarioId);
    }

    public NaoLidasResposta naoLidas() {
        String usuarioId = acesso.idUsuarioAtual();
        List<String> ids = conversas.findByParticipantesOrderByAtualizadaEmDesc(usuarioId).stream()
                .map(Conversa::getId)
                .toList();
        long total = ids.isEmpty() ? 0 : mensagens.countByConversaIdInAndRemetenteIdNotAndLidaFalse(ids, usuarioId);
        return new NaoLidasResposta(total);
    }

    /** O interessado conversa com o doador. Uma conversa nova só começa se a doação estiver disponível ou reservada para ele. */
    private ConversaIniciada iniciarPelaDoacao(String doacaoId, String usuarioId) {
        Doacao doacao = doacaoPublicada(doacaoId);
        if (usuarioId.equals(doacao.getDoadorId())) {
            throw new ConflitoException("Esta doação é sua. Para falar com quem pediu, abra o pedido.");
        }
        var existente = conversas.findByDoacaoIdAndInteressadoId(doacaoId, usuarioId);
        if (existente.isPresent()) {
            return new ConversaIniciada(resposta(existente.get(), usuarioId), false);
        }
        if (!doacao.ehDisponivel() && !usuarioId.equals(doacao.getReceptorId())) {
            throw new ConflitoException("Esta doação não está mais disponível.");
        }
        return criar(Conversa.sobreDoacao(doacaoId, doacao.getDoadorId(), usuarioId, agora()), usuarioId);
    }

    /** Doador ou receptor de um pedido de reserva conversam sobre a doação. Pedido encerrado só reabre a conversa que já existia. */
    private ConversaIniciada iniciarPelaReserva(String reservaId, String usuarioId) {
        Reserva reserva = reservas.findById(reservaId).orElseThrow(ConversaService::pedidoNaoEncontrado);
        Doacao doacao = doacoes.findById(reserva.getDoacaoId()).orElseThrow(ConversaService::pedidoNaoEncontrado);
        boolean participa = usuarioId.equals(doacao.getDoadorId()) || usuarioId.equals(reserva.getReceptorId());
        if (!participa) {
            throw pedidoNaoEncontrado();
        }
        var existente = conversas.findByDoacaoIdAndInteressadoId(doacao.getId(), reserva.getReceptorId());
        if (existente.isPresent()) {
            return new ConversaIniciada(resposta(existente.get(), usuarioId), false);
        }
        if (!reserva.estaAtiva() && reserva.getSituacao() != SituacaoReserva.ENTREGUE) {
            throw new ConflitoException("Este pedido foi encerrado. Não há mais o que combinar.");
        }
        return criar(Conversa.sobreDoacao(doacao.getId(), doacao.getDoadorId(), reserva.getReceptorId(), agora()), usuarioId);
    }

    /** Quem quer ajudar conversa com quem fez o pedido, enquanto ele estiver aberto. */
    private ConversaIniciada iniciarPelaSolicitacao(String solicitacaoId, String usuarioId) {
        Solicitacao solicitacao = solicitacoes.findById(solicitacaoId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Pedido não encontrado."));
        if (usuarioId.equals(solicitacao.getReceptorId())) {
            throw new ConflitoException("Este pedido é seu, então você não pode oferecer ajuda a ele.");
        }
        var existente = conversas.findBySolicitacaoIdAndInteressadoId(solicitacaoId, usuarioId);
        if (existente.isPresent()) {
            return new ConversaIniciada(resposta(existente.get(), usuarioId), false);
        }
        if (!solicitacao.ehAberta()) {
            throw new ConflitoException("Este pedido já foi encerrado.");
        }
        return criar(Conversa.sobreSolicitacao(solicitacaoId, solicitacao.getReceptorId(), usuarioId, agora()), usuarioId);
    }

    /** Grava a conversa nova. Se duas abas começaram ao mesmo tempo, o índice único garante uma só, e as duas a recebem. */
    private ConversaIniciada criar(Conversa nova, String usuarioId) {
        Conversa conversa;
        boolean criada = true;
        try {
            conversa = conversas.save(nova);
        } catch (DuplicateKeyException e) {
            conversa = (nova.getDoacaoId() != null
                    ? conversas.findByDoacaoIdAndInteressadoId(nova.getDoacaoId(), nova.getInteressadoId())
                    : conversas.findBySolicitacaoIdAndInteressadoId(nova.getSolicitacaoId(), nova.getInteressadoId()))
                    .orElseThrow(() -> e);
            criada = false;
        }
        vincularReserva(conversa);
        return new ConversaIniciada(resposta(conversa, usuarioId), criada);
    }

    /** Guarda a conversa no pedido de reserva do interessado, para a página do pedido levar direto a ela. */
    private void vincularReserva(Conversa conversa) {
        if (conversa.getDoacaoId() == null) {
            return;
        }
        reservas.findByDoacaoIdAndReceptorId(conversa.getDoacaoId(), conversa.getInteressadoId())
                .filter(reserva -> reserva.getConversaId() == null)
                .ifPresent(reserva -> {
                    reserva.vincularConversa(conversa.getId());
                    reservas.save(reserva);
                });
    }

    private Conversa encontrar(String id, String usuarioId) {
        return conversas.findById(id)
                .filter(conversa -> conversa.participa(usuarioId))
                .orElseThrow(() -> new RecursoNaoEncontradoException("Conversa não encontrada."));
    }

    private Doacao doacaoPublicada(String doacaoId) {
        return doacoes.findById(doacaoId)
                .filter(doacao -> !doacao.ehRascunho())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Doação não encontrada."));
    }

    private ConversaResposta resposta(Conversa conversa, String usuarioId) {
        Conversa.UltimaMensagem ultima = conversa.getUltimaMensagem();
        Ultima ultimaResposta = ultima == null ? null
                : new Ultima(ultima.conteudo(), ultima.enviadaEm(), usuarioId.equals(ultima.remetenteId()));
        String outraPessoa = usuarios.findById(conversa.outroParticipante(usuarioId))
                .map(Usuario::nomePublico)
                .orElse(null);
        return new ConversaResposta(
                conversa.getId(),
                item(conversa),
                outraPessoa,
                usuarioId.equals(conversa.getAutorId()),
                ultimaResposta,
                mensagens.countByConversaIdAndRemetenteIdNotAndLidaFalse(conversa.getId(), usuarioId),
                reserva(conversa),
                conversa.getDataInicio(),
                conversa.getAtualizadaEm());
    }

    /** O item da conversa; se ele tiver sido apagado, a conversa continua, só sem o título. */
    private Item item(Conversa conversa) {
        if (conversa.getDoacaoId() != null) {
            return doacoes.findById(conversa.getDoacaoId())
                    .map(doacao -> new Item(TipoItem.DOACAO, doacao.getId(), doacao.getTitulo(),
                            doacao.getFotos().isEmpty() ? null : FotoResposta.de(doacao.getId(), doacao.getFotos().getFirst()).url(),
                            doacao.getSituacao().name()))
                    .orElseGet(() -> new Item(TipoItem.DOACAO, conversa.getDoacaoId(), null, null, null));
        }
        return solicitacoes.findById(conversa.getSolicitacaoId())
                .map(solicitacao -> new Item(TipoItem.SOLICITACAO, solicitacao.getId(), solicitacao.getTitulo(),
                        solicitacao.getFotosReferencia().isEmpty() ? null
                                : FotoResposta.de(solicitacao.getId(), solicitacao.getFotosReferencia().getFirst()).url(),
                        solicitacao.getSituacao().name()))
                .orElseGet(() -> new Item(TipoItem.SOLICITACAO, conversa.getSolicitacaoId(), null, null, null));
    }

    private ReservaResumo reserva(Conversa conversa) {
        if (conversa.getDoacaoId() == null) {
            return null;
        }
        return reservas.findByDoacaoIdAndReceptorId(conversa.getDoacaoId(), conversa.getInteressadoId())
                .map(ReservaResumo::de)
                .orElse(null);
    }

    private Instant agora() {
        return Instant.now(relogio);
    }

    private static RecursoNaoEncontradoException pedidoNaoEncontrado() {
        return new RecursoNaoEncontradoException("Pedido não encontrado.");
    }
}
