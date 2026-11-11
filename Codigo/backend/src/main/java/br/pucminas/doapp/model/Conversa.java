package br.pucminas.doapp.model;

import java.time.Instant;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * Conversa entre duas pessoas sobre uma doação ou um pedido (coleção {@code conversas}).
 *
 * <p>O autor é o dono do item; o interessado é quem quer doar para o pedido ou receber a doação. Há uma conversa por
 * item e interessado: começar de novo devolve a mesma conversa.
 */
@Document("conversas")
@CompoundIndex(name = "item_interessado", def = "{'doacaoId': 1, 'solicitacaoId': 1, 'interessadoId': 1}", unique = true)
public class Conversa {

    @Id
    private String id;

    /** Autor e interessado, para listar as conversas de uma pessoa numa consulta só. */
    @Indexed
    private List<String> participantes;

    private String autorId;
    private String interessadoId;

    /** Uma das duas referências fica preenchida. */
    private String doacaoId;
    private String solicitacaoId;

    private Instant dataInicio;

    /** Última atividade (início ou última mensagem); a lista de conversas é ordenada por ela. */
    private Instant atualizadaEm;

    private UltimaMensagem ultimaMensagem;

    protected Conversa() {
    }

    private Conversa(String autorId, String interessadoId, String doacaoId, String solicitacaoId, Instant agora) {
        this.autorId = autorId;
        this.interessadoId = interessadoId;
        this.participantes = List.of(autorId, interessadoId);
        this.doacaoId = doacaoId;
        this.solicitacaoId = solicitacaoId;
        this.dataInicio = agora;
        this.atualizadaEm = agora;
    }

    public static Conversa sobreDoacao(String doacaoId, String doadorId, String interessadoId, Instant agora) {
        return new Conversa(doadorId, interessadoId, doacaoId, null, agora);
    }

    public static Conversa sobreSolicitacao(String solicitacaoId, String receptorId, String interessadoId, Instant agora) {
        return new Conversa(receptorId, interessadoId, null, solicitacaoId, agora);
    }

    public boolean participa(String usuarioId) {
        return participantes.contains(usuarioId);
    }

    /** A outra pessoa da conversa, vista por quem participa. */
    public String outroParticipante(String usuarioId) {
        return usuarioId.equals(autorId) ? interessadoId : autorId;
    }

    public void registrar(Mensagem mensagem) {
        this.ultimaMensagem = new UltimaMensagem(mensagem.getRemetenteId(), mensagem.getConteudo(), mensagem.getEnviadaEm());
        this.atualizadaEm = mensagem.getEnviadaEm();
    }

    public String getId() {
        return id;
    }

    public List<String> getParticipantes() {
        return participantes;
    }

    public String getAutorId() {
        return autorId;
    }

    public String getInteressadoId() {
        return interessadoId;
    }

    public String getDoacaoId() {
        return doacaoId;
    }

    public String getSolicitacaoId() {
        return solicitacaoId;
    }

    public Instant getDataInicio() {
        return dataInicio;
    }

    public Instant getAtualizadaEm() {
        return atualizadaEm;
    }

    public UltimaMensagem getUltimaMensagem() {
        return ultimaMensagem;
    }

    /** Cópia da última mensagem, para a lista de conversas não precisar ler a coleção {@code mensagens}. */
    public record UltimaMensagem(String remetenteId, String conteudo, Instant enviadaEm) {
    }
}
