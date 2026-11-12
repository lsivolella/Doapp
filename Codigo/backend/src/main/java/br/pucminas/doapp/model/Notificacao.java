package br.pucminas.doapp.model;

import java.time.Instant;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("notificacoes")
@CompoundIndex(name = "usuario_data", def = "{'usuarioId': 1, 'dataHora': -1}")
public class Notificacao {

    @Id
    private String id;

    private String usuarioId;
    private TipoNotificacao tipo;
    private String titulo;
    private String mensagem;
    private String link;
    private String fotoUrl;
    private Instant dataHora;
    private boolean lida;

    protected Notificacao() {
    }

    public Notificacao(String usuarioId, TipoNotificacao tipo, String titulo, String mensagem, String link,
            String fotoUrl, Instant dataHora) {
        this.usuarioId = usuarioId;
        this.tipo = tipo;
        this.titulo = titulo;
        this.mensagem = mensagem;
        this.link = link;
        this.fotoUrl = fotoUrl;
        this.dataHora = dataHora;
    }

    public String getFotoUrl() {
        return fotoUrl;
    }

    public void marcarLida() {
        this.lida = true;
    }

    public String getId() {
        return id;
    }

    public String getUsuarioId() {
        return usuarioId;
    }

    public TipoNotificacao getTipo() {
        return tipo;
    }

    public String getTitulo() {
        return titulo;
    }

    public String getMensagem() {
        return mensagem;
    }

    public String getLink() {
        return link;
    }

    public Instant getDataHora() {
        return dataHora;
    }

    public boolean isLida() {
        return lida;
    }
}
