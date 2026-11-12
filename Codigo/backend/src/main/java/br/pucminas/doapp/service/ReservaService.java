package br.pucminas.doapp.service;

import java.time.Clock;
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
import br.pucminas.doapp.exception.RecursoNaoEncontradoException;
import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.Reserva;
import br.pucminas.doapp.model.SituacaoDoacao;
import br.pucminas.doapp.model.SituacaoReserva;
import br.pucminas.doapp.model.TipoConta;
import br.pucminas.doapp.model.Usuario;
import br.pucminas.doapp.repository.DoacaoRepository;
import br.pucminas.doapp.repository.ReservaRepository;
import br.pucminas.doapp.repository.UsuarioRepository;

/**
 * Reserva de doações. O receptor pede o item; o doador vê os pedidos e confirma um, e só um por doação.
 * Quando um é confirmado, os outros pedidos pendentes são encerrados. Depois, o receptor confirma o recebimento.
 *
 * <p>Só quem participa de um pedido (o doador da doação e o receptor que pediu) o enxerga; para os demais, ele não existe.
 */
@Service
public class ReservaService {

    private static final EnumSet<SituacaoReserva> VISIVEIS_AO_DOADOR =
            EnumSet.of(SituacaoReserva.PENDENTE, SituacaoReserva.CONFIRMADA, SituacaoReserva.ENTREGUE);

    private final ReservaRepository reservas;
    private final DoacaoRepository doacoes;
    private final UsuarioRepository usuarios;
    private final ControleAcessoService acesso;
    private final NotificacaoService notificacoes;
    private final Clock relogio;

    public ReservaService(ReservaRepository reservas, DoacaoRepository doacoes, UsuarioRepository usuarios,
            ControleAcessoService acesso, NotificacaoService notificacoes, Clock relogio) {
        this.reservas = reservas;
        this.doacoes = doacoes;
        this.usuarios = usuarios;
        this.acesso = acesso;
        this.notificacoes = notificacoes;
        this.relogio = relogio;
    }

    /** O receptor logado pede a doação. Quem já pediu e desistiu (ou foi dispensado) pode pedir de novo. */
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
            throw new ConflitoException("Você já pediu este item.");
        } else {
            reserva.pedirNovamente(agora);
        }

        try {
            reserva = reservas.save(reserva);
        } catch (DuplicateKeyException e) {
            throw new ConflitoException("Você já pediu este item.");
        }
        avisarDoador(doacao, "Alguém pediu “%s”. Veja o pedido e responda quando puder.");
        return resposta(reserva, doacao, receptorId);
    }

    /** Pedidos de uma doação, só para o doador: os que ainda valem, do mais antigo ao mais novo. */
    public List<ReservaResposta> listarDaDoacao(String doacaoId) {
        Doacao doacao = doacaoPublicada(doacaoId);
        String usuarioId = acesso.idUsuarioAtual();
        exigirDoador(doacao, usuarioId);
        return reservas.findByDoacaoIdAndSituacaoInOrderByCriadaEmAsc(doacaoId, VISIVEIS_AO_DOADOR).stream()
                .map(reserva -> resposta(reserva, doacao, usuarioId))
                .toList();
    }

    /** Pedidos feitos pelo usuário logado, dos mais recentes para os mais antigos. */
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
        return resposta(reserva, doacao, usuarioId);
    }

    /** O doador escolhe este pedido: a doação fica reservada e os demais pedidos pendentes são encerrados. */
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
        // A condição "só se ainda estiver disponível" é do banco: dois doadores/cliques simultâneos não reservam duas vezes.
        if (!doacoes.reservarSeDisponivel(doacao.getId(), reserva.getId(), reserva.getReceptorId(), agora)) {
            throw new ConflitoException("Esta doação já está reservada ou não está mais disponível.");
        }
        List<Reserva> encerradas;
        try {
            reserva.confirmar(agora);
            reservas.save(reserva);
            encerradas = encerrarPendentes(doacao.getId(), agora);
        } catch (RuntimeException e) {
            desfazerReserva(doacao.getId(), agora);
            throw e;
        }
        avisarReceptor(reserva, "Seu pedido de “%s” foi confirmado! Agora é só combinar a entrega.", doacao);
        encerradas.forEach(encerrada -> avisarReceptor(encerrada,
                "“%s” foi reservado para outra pessoa. Que tal ver outras doações?", doacao));
        return resposta(reserva, doacao, usuarioId);
    }

    /** O doador desfaz a confirmação: a doação volta a ficar disponível. */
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
        avisarReceptor(reserva, "A reserva de “%s” foi desfeita por quem doou.", doacao);
        return resposta(reserva, doacao, usuarioId);
    }

    /** O receptor desiste do pedido, ainda pendente ou já confirmado. */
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
            avisarDoador(doacao, "Quem ia receber “%s” desistiu. O item voltou a ficar disponível.");
        } else {
            avisarDoador(doacao, "Um pedido de “%s” foi cancelado por quem pediu.");
        }
        return resposta(reserva, doacao, usuarioId);
    }

    /** O receptor confirma que recebeu o item: o pedido e a doação passam a entregues. */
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
        avisarDoador(doacao, "“%s” foi entregue. Obrigado por doar!");
        return resposta(reserva, doacao, usuarioId);
    }

    /** Encerra os pedidos que sobraram pendentes; o confirmado já foi gravado e não entra na consulta. */
    private List<Reserva> encerrarPendentes(String doacaoId, Instant agora) {
        List<Reserva> pendentes = reservas.findByDoacaoIdAndSituacaoInOrderByCriadaEmAsc(
                doacaoId, EnumSet.of(SituacaoReserva.PENDENTE));
        pendentes.forEach(pendente -> pendente.encerrar(agora));
        reservas.saveAll(pendentes);
        return pendentes;
    }

    private void avisarDoador(Doacao doacao, String mensagem) {
        notificacoes.avisarSobreDoacao(doacao.getDoadorId(), doacao, mensagem, "/doacoes/" + doacao.getId());
    }

    private void avisarReceptor(Reserva reserva, String mensagem, Doacao doacao) {
        notificacoes.avisarSobreDoacao(reserva.getReceptorId(), doacao, mensagem, "/reservas/" + reserva.getId());
    }

    private void liberarDoacao(Doacao doacao, Instant agora) {
        doacao.liberarReserva(agora);
        doacoes.save(doacao);
    }

    /** Volta a doação a disponível quando a confirmação falhou depois de reservá-la. */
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
        if (doacao.ehRascunho()) {
            throw new RecursoNaoEncontradoException("Doação não encontrada.");
        }
        return doacao;
    }

    /** Quem não participa do pedido não sabe que ele existe. */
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

    /** O que o doador pode ver do receptor: o primeiro nome de uma pessoa ou o nome da instituição. */
    private String nomePublico(String receptorId) {
        Optional<Usuario> receptor = usuarios.findById(receptorId);
        return receptor.map(usuario -> usuario.getTipo() == TipoConta.INSTITUICAO
                        ? usuario.getNome()
                        : usuario.getNome().strip().split("\\s+")[0])
                .orElse(null);
    }

    private Instant agora() {
        return Instant.now(relogio);
    }

    private static RecursoNaoEncontradoException pedidoNaoEncontrado() {
        return new RecursoNaoEncontradoException("Pedido não encontrado.");
    }
}
