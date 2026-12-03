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
import br.pucminas.doapp.dto.EventoBatePapo;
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
import br.pucminas.doapp.service.push.AvisoPush;
import br.pucminas.doapp.service.push.EnvioPush;

@Service
public class ConversaService {

    static final int TAMANHO_MAXIMO = 1000;

    static final int MENSAGENS_AO_ABRIR = 100;

    static final int RESUMO_PUSH = 120;

    private final ConversaRepository conversas;
    private final MensagemRepository mensagens;
    private final DoacaoRepository doacoes;
    private final SolicitacaoRepository solicitacoes;
    private final ReservaRepository reservas;
    private final UsuarioRepository usuarios;
    private final ControleAcessoService acesso;
    private final Clock relogio;
    private final EventosBatePapo eventos;
    private final EnvioPush push;

    public ConversaService(ConversaRepository conversas, MensagemRepository mensagens, DoacaoRepository doacoes,
            SolicitacaoRepository solicitacoes, ReservaRepository reservas, UsuarioRepository usuarios,
            ControleAcessoService acesso, Clock relogio, EventosBatePapo eventos, EnvioPush push) {
        this.conversas = conversas;
        this.mensagens = mensagens;
        this.doacoes = doacoes;
        this.solicitacoes = solicitacoes;
        this.reservas = reservas;
        this.usuarios = usuarios;
        this.acesso = acesso;
        this.relogio = relogio;
        this.eventos = eventos;
        this.push = push;
    }

    public record ConversaIniciada(ConversaResposta conversa, boolean nova) {
    }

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
        String destinatario = conversa.outroParticipante(usuarioId);
        eventos.enviar(destinatario, EventoBatePapo.mensagem(conversa.getId(), MensagemResposta.de(mensagem, destinatario)));
        avisarNoCelular(destinatario, usuarioId, conversa.getId(), conteudo);
        return MensagemResposta.de(mensagem, usuarioId);
    }

    private void avisarNoCelular(String destinatario, String remetenteId, String conversaId, String conteudo) {
        String remetente = usuarios.findById(remetenteId).map(Usuario::nomePublico).orElse("alguém");
        String resumo = conteudo.length() > RESUMO_PUSH ? conteudo.substring(0, RESUMO_PUSH - 1) + "…" : conteudo;
        push.enviar(destinatario, new AvisoPush("Nova mensagem de " + remetente, resumo, "/bate-papo/" + conversaId,
                "conversa-" + conversaId));
    }

    public void marcarComoLidas(String id) {
        String usuarioId = acesso.idUsuarioAtual();
        Conversa conversa = encontrar(id, usuarioId);
        if (mensagens.marcarComoLidas(conversa.getId(), usuarioId) > 0) {
            eventos.enviar(conversa.outroParticipante(usuarioId), EventoBatePapo.leitura(conversa.getId()));
        }
    }

    public NaoLidasResposta naoLidas() {
        String usuarioId = acesso.idUsuarioAtual();
        List<String> ids = conversas.findByParticipantesOrderByAtualizadaEmDesc(usuarioId).stream()
                .map(Conversa::getId)
                .toList();
        long total = ids.isEmpty() ? 0 : mensagens.countByConversaIdInAndRemetenteIdNotAndLidaFalse(ids, usuarioId);
        return new NaoLidasResposta(total);
    }

    private ConversaIniciada iniciarPelaDoacao(String doacaoId, String usuarioId) {
        Doacao doacao = doacaoPublicada(doacaoId);
        if (usuarioId.equals(doacao.getDoadorId())) {
            throw new ConflitoException("Esta doação é sua. Para falar com um interessado, abra a lista de interessados.");
        }
        var existente = conversas.findByDoacaoIdAndInteressadoId(doacaoId, usuarioId);
        if (existente.isPresent()) {
            return new ConversaIniciada(resposta(existente.get(), usuarioId), false);
        }
        if ((!doacao.ehDisponivel() || doacao.estaExcluida()) && !usuarioId.equals(doacao.getReceptorId())) {
            throw new ConflitoException("Esta doação não está mais disponível.");
        }
        return criar(Conversa.sobreDoacao(doacaoId, doacao.getDoadorId(), usuarioId, agora()), usuarioId);
    }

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
        if (!solicitacao.ehAberta() || solicitacao.estaExcluida()) {
            throw new ConflitoException("Este pedido já foi encerrado.");
        }
        return criar(Conversa.sobreSolicitacao(solicitacaoId, solicitacao.getReceptorId(), usuarioId, agora()), usuarioId);
    }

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
