package br.pucminas.doapp.service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Collection;
import java.util.EnumSet;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;

import br.pucminas.doapp.dto.ReservaResposta;
import br.pucminas.doapp.exception.AcessoNegadoException;
import br.pucminas.doapp.exception.ConflitoException;
import br.pucminas.doapp.exception.DadosInvalidosException;
import br.pucminas.doapp.exception.RecursoNaoEncontradoException;
import br.pucminas.doapp.model.ConfirmacaoEntrega;
import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.Reserva;
import br.pucminas.doapp.model.SituacaoDoacao;
import br.pucminas.doapp.model.SituacaoReserva;
import br.pucminas.doapp.model.Usuario;
import br.pucminas.doapp.repository.DoacaoRepository;
import br.pucminas.doapp.repository.ReservaRepository;
import br.pucminas.doapp.repository.UsuarioRepository;

@Service
public class ReservaService {

    static final String CODIGO_NAO_CONFERE = "O código não confere. Peça para a pessoa mostrar o código de novo.";
    static final String MUITAS_TENTATIVAS_CODIGO = "Muitas tentativas com o código errado. Espere alguns minutos e tente de novo.";
    private static final int TENTATIVAS_CODIGO = 5;
    private static final Duration JANELA_CODIGO = Duration.ofMinutes(15);

    private static final EnumSet<SituacaoReserva> VISIVEIS_AO_DOADOR =
            EnumSet.of(SituacaoReserva.PENDENTE, SituacaoReserva.CONFIRMADA, SituacaoReserva.ENTREGUE);

    static final String JA_TEM_INTERESSE = "Você já demonstrou interesse neste item.";

    private final ReservaRepository reservas;
    private final DoacaoRepository doacoes;
    private final UsuarioRepository usuarios;
    private final ControleAcessoService acesso;
    private final NotificacaoService notificacoes;
    private final Clock relogio;
    private final CodigoEntrega codigos;
    private final LimiteTentativas limite;

    public ReservaService(ReservaRepository reservas, DoacaoRepository doacoes, UsuarioRepository usuarios,
            ControleAcessoService acesso, NotificacaoService notificacoes, Clock relogio, CodigoEntrega codigos,
            LimiteTentativas limite) {
        this.reservas = reservas;
        this.doacoes = doacoes;
        this.usuarios = usuarios;
        this.acesso = acesso;
        this.notificacoes = notificacoes;
        this.relogio = relogio;
        this.codigos = codigos;
        this.limite = limite;
    }

    public ReservaResposta pedir(String doacaoId) {
        String receptorId = acesso.idUsuarioAtual();
        Doacao doacao = doacaoPublicada(doacaoId);
        if (doacao.getDoadorId().equals(receptorId)) {
            throw new ConflitoException("Esta doação é sua, então você não pode pedi-la.");
        }
        if (!doacao.ehDisponivel()) {
            throw new ConflitoException("Esta doação não está mais disponível.");
        }

        Instant agora = agora();
        Reserva reserva = reservas.findByDoacaoIdAndReceptorId(doacaoId, receptorId).orElse(null);
        if (reserva == null) {
            reserva = new Reserva(doacaoId, receptorId, agora);
        } else if (reserva.estaAtiva()) {
            throw new ConflitoException(JA_TEM_INTERESSE);
        } else {
            reserva.pedirNovamente(agora);
        }

        try {
            reserva = reservas.save(reserva);
        } catch (DuplicateKeyException e) {
            throw new ConflitoException(JA_TEM_INTERESSE);
        }
        notificacoes.avisarSobreDoacao(doacao.getDoadorId(), doacao, comNome(receptorId, "%s quer “%%s”"),
                "Veja o interesse e responda quando puder.", "/reservas/" + reserva.getId());
        return resposta(reserva, doacao, receptorId);
    }

    public List<ReservaResposta> listarDaDoacao(String doacaoId) {
        Doacao doacao = doacaoPublicada(doacaoId);
        String usuarioId = acesso.idUsuarioAtual();
        exigirDoador(doacao, usuarioId);
        return reservas.findByDoacaoIdAndSituacaoInOrderByCriadaEmAsc(doacaoId, VISIVEIS_AO_DOADOR).stream()
                .map(reserva -> resposta(reserva, doacao, usuarioId))
                .toList();
    }

    public List<ReservaResposta> listarMinhas() {
        String usuarioId = acesso.idUsuarioAtual();
        return comDoacao(reservas.findByReceptorIdOrderByAtualizadaEmDesc(usuarioId), usuarioId);
    }

    public List<ReservaResposta> listarMinhas(Collection<SituacaoReserva> situacoes) {
        String usuarioId = acesso.idUsuarioAtual();
        return comDoacao(reservas.findByReceptorIdAndSituacaoInOrderByAtualizadaEmDesc(usuarioId, situacoes), usuarioId);
    }

    private List<ReservaResposta> comDoacao(List<Reserva> lista, String usuarioId) {
        return lista.stream()
                .map(reserva -> doacoes.findById(reserva.getDoacaoId())
                        .map(doacao -> resposta(reserva, doacao, usuarioId))
                        .orElse(null))
                .filter(Objects::nonNull)
                .toList();
    }

    public ReservaResposta buscar(String id) {
        String usuarioId = acesso.idUsuarioAtual();
        Reserva reserva = encontrar(id);
        Doacao doacao = doacaoDaReserva(reserva);
        exigirParticipante(reserva, doacao, usuarioId);
        if (usuarioId.equals(reserva.getReceptorId()) && reserva.estaConfirmada() && reserva.getCodigoEntrega() == null) {
            reserva.definirCodigoEntrega(codigos.gerar());
            reserva = reservas.save(reserva);
        }
        return resposta(reserva, doacao, usuarioId);
    }

    public ReservaResposta confirmar(String id) {
        String usuarioId = acesso.idUsuarioAtual();
        Reserva reserva = encontrar(id);
        Doacao doacao = doacaoDaReserva(reserva);
        exigirParticipante(reserva, doacao, usuarioId);
        exigirDoador(doacao, usuarioId);
        if (!reserva.estaPendente()) {
            throw new ConflitoException("Este pedido não está mais pendente.");
        }

        Instant agora = agora();
        if (!doacoes.reservarSeDisponivel(doacao.getId(), reserva.getId(), reserva.getReceptorId(), agora)) {
            throw new ConflitoException("Esta doação já está reservada ou não está mais disponível.");
        }
        List<Reserva> encerradas;
        try {
            reserva.confirmar(agora, codigos.gerar());
            reservas.save(reserva);
            encerradas = encerrarPendentes(doacao.getId(), agora);
        } catch (RuntimeException e) {
            desfazerReserva(doacao.getId(), agora);
            throw e;
        }
        avisarReceptor(reserva, doacao, "“%s” foi reservado para você", "Agora é só combinar a entrega.");
        encerradas.forEach(encerrada -> avisarReceptor(encerrada, doacao,
                "“%s” foi reservado para outra pessoa", "Que tal ver outras doações?"));
        return resposta(reserva, doacao, usuarioId);
    }

    public ReservaResposta revogar(String id) {
        String usuarioId = acesso.idUsuarioAtual();
        Reserva reserva = encontrar(id);
        Doacao doacao = doacaoDaReserva(reserva);
        exigirParticipante(reserva, doacao, usuarioId);
        exigirDoador(doacao, usuarioId);
        if (!reserva.estaConfirmada()) {
            throw new ConflitoException("Só dá para revogar um pedido já confirmado.");
        }

        Instant agora = agora();
        reserva.revogar(agora);
        reservas.save(reserva);
        liberarDoacao(doacao, agora);
        avisarReceptor(reserva, doacao, "A reserva de “%s” foi desfeita", "Quem doou desfez a confirmação.");
        return resposta(reserva, doacao, usuarioId);
    }

    public ReservaResposta cancelar(String id) {
        String usuarioId = acesso.idUsuarioAtual();
        Reserva reserva = encontrar(id);
        Doacao doacao = doacaoDaReserva(reserva);
        exigirParticipante(reserva, doacao, usuarioId);
        exigirReceptor(reserva, usuarioId);
        if (!reserva.estaAtiva()) {
            throw new ConflitoException("Este pedido já foi encerrado.");
        }

        Instant agora = agora();
        boolean estavaConfirmada = reserva.estaConfirmada();
        reserva.cancelar(agora);
        reservas.save(reserva);
        if (estavaConfirmada) {
            liberarDoacao(doacao, agora);
            avisarDoador(doacao, comNome(reserva.getReceptorId(), "%s desistiu de “%%s”"), "O item voltou a ficar disponível.");
        } else {
            avisarDoador(doacao, comNome(reserva.getReceptorId(), "%s não quer mais “%%s”"), "O interesse foi cancelado.");
        }
        return resposta(reserva, doacao, usuarioId);
    }

    public ReservaResposta receber(String id) {
        String usuarioId = acesso.idUsuarioAtual();
        Reserva reserva = encontrar(id);
        Doacao doacao = doacaoDaReserva(reserva);
        exigirParticipante(reserva, doacao, usuarioId);
        exigirReceptor(reserva, usuarioId);
        if (!reserva.estaConfirmada()) {
            throw new ConflitoException("O doador ainda não confirmou este pedido.");
        }

        Instant agora = agora();
        reserva.entregar(agora);
        reservas.save(reserva);
        doacao.entregar(agora);
        doacoes.save(doacao);
        avisarDoador(doacao, "“%s” foi entregue", "Obrigado por doar!");
        return resposta(reserva, doacao, usuarioId);
    }

    public ReservaResposta entregarComCodigo(String id, String codigo) {
        String usuarioId = acesso.idUsuarioAtual();
        Reserva reserva = encontrar(id);
        Doacao doacao = doacaoDaReserva(reserva);
        exigirParticipante(reserva, doacao, usuarioId);
        exigirDoador(doacao, usuarioId);
        if (reserva.getSituacao() == SituacaoReserva.ENTREGUE) {
            throw new ConflitoException("Esta entrega já foi confirmada.");
        }
        if (!reserva.estaConfirmada()) {
            throw new ConflitoException("Confirme a reserva antes de registrar a entrega.");
        }
        String chave = "codigo-entrega:" + reserva.getId();
        limite.conferir(chave, TENTATIVAS_CODIGO, JANELA_CODIGO, MUITAS_TENTATIVAS_CODIGO);
        if (!reserva.codigoConfere(codigo)) {
            limite.registrar(chave, JANELA_CODIGO);
            throw new DadosInvalidosException("codigo", CODIGO_NAO_CONFERE);
        }
        limite.limpar(chave);

        Instant agora = agora();
        reserva.entregar(agora, ConfirmacaoEntrega.CODIGO);
        reservas.save(reserva);
        doacao.entregar(agora);
        doacoes.save(doacao);
        avisarReceptor(reserva, doacao, "A entrega de “%s” foi confirmada", "Que bom que deu certo! Aproveite.");
        return resposta(reserva, doacao, usuarioId);
    }

    private List<Reserva> encerrarPendentes(String doacaoId, Instant agora) {
        List<Reserva> pendentes = reservas.findByDoacaoIdAndSituacaoInOrderByCriadaEmAsc(
                doacaoId, EnumSet.of(SituacaoReserva.PENDENTE));
        pendentes.forEach(pendente -> pendente.encerrar(agora));
        reservas.saveAll(pendentes);
        return pendentes;
    }

    private void avisarDoador(Doacao doacao, String titulo, String mensagem) {
        notificacoes.avisarSobreDoacao(doacao.getDoadorId(), doacao, titulo, mensagem, "/doacoes/" + doacao.getId());
    }

    private void avisarReceptor(Reserva reserva, Doacao doacao, String titulo, String mensagem) {
        notificacoes.avisarSobreDoacao(reserva.getReceptorId(), doacao, titulo, mensagem,
                "/reservas/" + reserva.getId());
    }

    private void liberarDoacao(Doacao doacao, Instant agora) {
        doacao.liberarReserva(agora);
        doacoes.save(doacao);
    }

    private void desfazerReserva(String doacaoId, Instant agora) {
        doacoes.findById(doacaoId).ifPresent(doacao -> {
            if (doacao.getSituacao() == SituacaoDoacao.RESERVADA) {
                liberarDoacao(doacao, agora);
            }
        });
    }

    private Reserva encontrar(String id) {
        return reservas.findById(id).orElseThrow(ReservaService::pedidoNaoEncontrado);
    }

    private Doacao doacaoDaReserva(Reserva reserva) {
        return doacoes.findById(reserva.getDoacaoId()).orElseThrow(ReservaService::pedidoNaoEncontrado);
    }

    private Doacao doacaoPublicada(String doacaoId) {
        Doacao doacao = doacoes.findById(doacaoId).orElseThrow(() -> new RecursoNaoEncontradoException("Doação não encontrada."));
        if (doacao.ehRascunho() || doacao.estaExcluida()) {
            throw new RecursoNaoEncontradoException("Doação não encontrada.");
        }
        return doacao;
    }

    private static void exigirParticipante(Reserva reserva, Doacao doacao, String usuarioId) {
        boolean participa = usuarioId.equals(doacao.getDoadorId()) || usuarioId.equals(reserva.getReceptorId());
        if (!participa) {
            throw pedidoNaoEncontrado();
        }
    }

    private static void exigirDoador(Doacao doacao, String usuarioId) {
        if (!usuarioId.equals(doacao.getDoadorId())) {
            throw new AcessoNegadoException("Só o doador pode fazer isso.");
        }
    }

    private static void exigirReceptor(Reserva reserva, String usuarioId) {
        if (!usuarioId.equals(reserva.getReceptorId())) {
            throw new AcessoNegadoException("Só quem fez o pedido pode fazer isso.");
        }
    }

    private ReservaResposta resposta(Reserva reserva, Doacao doacao, String usuarioId) {
        boolean souDoador = usuarioId.equals(doacao.getDoadorId());
        boolean souReceptor = usuarioId.equals(reserva.getReceptorId());
        String nome = souDoador ? nomePublico(reserva.getReceptorId()) : null;
        return ReservaResposta.de(reserva, doacao.getTitulo(), nome, souDoador, souReceptor);
    }

    /**
     * Título de notificação com o nome público de quem tem interesse (ou
     * "Alguém"), para o doador saber de quem é o aviso sem abrir a doação. O
     * "%%s" que sobra recebe o título da doação no NotificacaoService.
     */
    private String comNome(String receptorId, String modelo) {
        String nome = Optional.ofNullable(nomePublico(receptorId)).orElse("Alguém");
        return modelo.formatted(nome.replace("%", "%%"));
    }

    private String nomePublico(String receptorId) {
        Optional<Usuario> receptor = usuarios.findById(receptorId);
        return receptor.map(Usuario::nomePublico).orElse(null);
    }

    private Instant agora() {
        return Instant.now(relogio);
    }

    private static RecursoNaoEncontradoException pedidoNaoEncontrado() {
        return new RecursoNaoEncontradoException("Pedido não encontrado.");
    }
}
