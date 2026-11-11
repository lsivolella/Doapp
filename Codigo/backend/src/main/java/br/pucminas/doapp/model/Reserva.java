package br.pucminas.doapp.model;

import java.time.Instant;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * Pedido de um receptor para ficar com uma doação (coleção {@code reservas}).
 *
 * <p>Uma doação pode ter vários pedidos, mas só um é confirmado. Há um documento por par doação e receptor:
 * quem cancelou, foi revogado ou encerrado e pede de novo reaproveita o mesmo documento ({@link #pedirNovamente}).
 */
@Document("reservas")
@CompoundIndex(name = "doacao_receptor", def = "{'doacaoId': 1, 'receptorId': 1}", unique = true)
public class Reserva {

    @Id
    private String id;

    @Indexed
    private String doacaoId;

    /** Quem pediu o item. Nunca sai na resposta da API, para não expor o receptor (RNF03). */
    @Indexed
    private String receptorId;

    private SituacaoReserva situacao;

    private Instant criadaEm;
    private Instant atualizadaEm;
    private Instant confirmadaEm;
    private Instant entregueEm;
    private Instant encerradaEm;

    /** Conversa entre doador e receptor sobre este pedido; preenchida quando o chat existir. */
    private String conversaId;

    protected Reserva() {
    }

    /** Cria um pedido pendente. */
    public Reserva(String doacaoId, String receptorId, Instant agora) {
        this.doacaoId = doacaoId;
        this.receptorId = receptorId;
        this.situacao = SituacaoReserva.PENDENTE;
        this.criadaEm = agora;
        this.atualizadaEm = agora;
    }

    /** Liga o pedido à conversa entre doador e receptor; feito uma vez, quando a conversa começa. */
    public void vincularConversa(String conversaId) {
        this.conversaId = conversaId;
    }

    public boolean estaPendente() {
        return situacao == SituacaoReserva.PENDENTE;
    }

    public boolean estaConfirmada() {
        return situacao == SituacaoReserva.CONFIRMADA;
    }

    /** Pendente ou confirmada: o receptor ainda está no jogo e não pode pedir de novo. */
    public boolean estaAtiva() {
        return estaPendente() || estaConfirmada();
    }

    /** O doador escolheu este pedido. */
    public void confirmar(Instant agora) {
        exigir(estaPendente(), "Só um pedido pendente pode ser confirmado.");
        this.situacao = SituacaoReserva.CONFIRMADA;
        this.confirmadaEm = agora;
        this.atualizadaEm = agora;
    }

    /** O receptor desiste, antes ou depois da confirmação. */
    public void cancelar(Instant agora) {
        exigir(estaAtiva(), "Só um pedido pendente ou confirmado pode ser cancelado.");
        encerrarCom(SituacaoReserva.CANCELADA, agora);
    }

    /** O doador desfaz a confirmação. */
    public void revogar(Instant agora) {
        exigir(estaConfirmada(), "Só um pedido confirmado pode ser revogado.");
        encerrarCom(SituacaoReserva.REVOGADA, agora);
    }

    /** O pedido não foi escolhido: outro foi confirmado ou a doação expirou. */
    public void encerrar(Instant agora) {
        exigir(estaPendente(), "Só um pedido pendente pode ser encerrado.");
        encerrarCom(SituacaoReserva.ENCERRADA, agora);
    }

    /** O receptor confirma que recebeu o item. */
    public void entregar(Instant agora) {
        exigir(estaConfirmada(), "Só um pedido confirmado pode ser entregue.");
        this.situacao = SituacaoReserva.ENTREGUE;
        this.entregueEm = agora;
        this.atualizadaEm = agora;
    }

    /** Volta a pendente um pedido cancelado, revogado ou encerrado. */
    public void pedirNovamente(Instant agora) {
        exigir(situacao == SituacaoReserva.CANCELADA || situacao == SituacaoReserva.REVOGADA
                || situacao == SituacaoReserva.ENCERRADA, "Este pedido não pode ser refeito.");
        this.situacao = SituacaoReserva.PENDENTE;
        this.criadaEm = agora;
        this.atualizadaEm = agora;
        this.confirmadaEm = null;
        this.encerradaEm = null;
    }

    private void encerrarCom(SituacaoReserva nova, Instant agora) {
        this.situacao = nova;
        this.encerradaEm = agora;
        this.atualizadaEm = agora;
    }

    private static void exigir(boolean condicao, String mensagem) {
        if (!condicao) {
            throw new IllegalStateException(mensagem);
        }
    }

    public String getId() {
        return id;
    }

    public String getDoacaoId() {
        return doacaoId;
    }

    public String getReceptorId() {
        return receptorId;
    }

    public SituacaoReserva getSituacao() {
        return situacao;
    }

    public Instant getCriadaEm() {
        return criadaEm;
    }

    public Instant getAtualizadaEm() {
        return atualizadaEm;
    }

    public Instant getConfirmadaEm() {
        return confirmadaEm;
    }

    public Instant getEntregueEm() {
        return entregueEm;
    }

    public Instant getEncerradaEm() {
        return encerradaEm;
    }

    public String getConversaId() {
        return conversaId;
    }
}
