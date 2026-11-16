package br.pucminas.doapp.model;

import java.time.Instant;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("inscricoesPush")
public class InscricaoPush {

    @Id
    private String id;

    @Indexed
    private String usuarioId;

    @Indexed(unique = true)
    private String endpoint;

    private String p256dh;

    private String auth;

    private Instant criadaEm;

    protected InscricaoPush() {
    }

    public InscricaoPush(String usuarioId, String endpoint, String p256dh, String auth, Instant criadaEm) {
        this.usuarioId = usuarioId;
        this.endpoint = endpoint;
        this.p256dh = p256dh;
        this.auth = auth;
        this.criadaEm = criadaEm;
    }

    public void renovar(String novoUsuarioId, String novaP256dh, String novoAuth, Instant agora) {
        this.usuarioId = novoUsuarioId;
        this.p256dh = novaP256dh;
        this.auth = novoAuth;
        this.criadaEm = agora;
    }

    public String getId() {
        return id;
    }

    public String getUsuarioId() {
        return usuarioId;
    }

    public String getEndpoint() {
        return endpoint;
    }

    public String getP256dh() {
        return p256dh;
    }

    public String getAuth() {
        return auth;
    }

    public Instant getCriadaEm() {
        return criadaEm;
    }
}
