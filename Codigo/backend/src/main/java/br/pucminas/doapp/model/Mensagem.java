package br.pucminas.doapp.model;

import java.time.Instant;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

/** Mensagem de texto de uma conversa (coleção {@code mensagens}). */
@Document("mensagens")
@CompoundIndex(name = "conversa_envio", def = "{'conversaId': 1, 'enviadaEm': 1}")
public class Mensagem {

    @Id
    private String id;

    private String conversaId;
    private String remetenteId;
    private TipoMensagem tipo;
    private String conteudo;
    private Instant enviadaEm;

    /** Se o destinatário já viu a mensagem. */
    private boolean lida;

    protected Mensagem() {
    }

    public Mensagem(String conversaId, String remetenteId, String conteudo, Instant agora) {
        this.conversaId = conversaId;
        this.remetenteId = remetenteId;
        this.tipo = TipoMensagem.TEXTO;
        this.conteudo = conteudo;
        this.enviadaEm = agora;
    }

    public String getId() {
        return id;
    }

    public String getConversaId() {
        return conversaId;
    }

    public String getRemetenteId() {
        return remetenteId;
    }

    public TipoMensagem getTipo() {
        return tipo;
    }

    public String getConteudo() {
        return conteudo;
    }

    public Instant getEnviadaEm() {
        return enviadaEm;
    }

    public boolean isLida() {
        return lida;
    }
}
