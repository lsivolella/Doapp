package br.pucminas.doapp.model;

import java.time.Instant;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("reservas")
@CompoundIndex(name = "doacao_receptor", def = "{'doacaoId': 1, 'receptorId': 1}", unique = true)
public class Reserva {

    @Id
    private String id;

    @Indexed
    private String doacaoId;

    @Indexed
    private String receptorId;

    private SituacaoReserva situacao;

    private Instant criadaEm;
    private Instant atualizadaEm;
    private Instant confirmadaEm;
    private Instant entregueEm;
    private Instant encerradaEm;

    private String conversaId;

    protected Reserva() {
    }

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

    public boolean estaAtiva() {
        return estaPendente() || estaConfirmada();
    }

    public void confirmar(Instant agora) {
        exigir(estaPendente(), "Só um pedido pendente pode ser confirmado.");
        this.situacao = SituacaoReserva.CONFIRMADA;
        this.confirmadaEm = agora;
        this.atualizadaEm = agora;
    }

    public void cancelar(Instant agora) {
        exigir(estaAtiva(), "Só um pedido pendente ou confirmado pode ser cancelado.");
        encerrarCom(SituacaoReserva.CANCELADA, agora);
    }

    public void revogar(Instant agora) {
        exigir(estaConfirmada(), "Só um pedido confirmado pode ser revogado.");
        encerrarCom(SituacaoReserva.REVOGADA, agora);
    }

    public void encerrar(Instant agora) {
        exigir(estaPendente(), "Só um pedido pendente pode ser encerrado.");
        encerrarCom(SituacaoReserva.ENCERRADA, agora);
    }

    public void entregar(Instant agora) {
        exigir(estaConfirmada(), "Só um pedido confirmado pode ser entregue.");
        this.situacao = SituacaoReserva.ENTREGUE;
        this.entregueEm = agora;
        this.atualizadaEm = agora;
    }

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
