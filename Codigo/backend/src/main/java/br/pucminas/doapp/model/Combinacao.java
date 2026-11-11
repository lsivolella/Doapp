package br.pucminas.doapp.model;

import java.time.Instant;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * Sugestão automática entre uma doação e um pedido (coleção {@code combinacoes}).
 *
 * <p>O índice único garante um documento por par: uma sugestão recusada nunca volta a aparecer.
 */
@Document("combinacoes")
@CompoundIndex(name = "doacao_solicitacao", def = "{'doacaoId': 1, 'solicitacaoId': 1}", unique = true)
public class Combinacao {

    @Id
    private String id;

    private String doacaoId;

    @Indexed
    private String solicitacaoId;

    private SituacaoCombinacao situacao;

    private Instant dataGeracao;

    protected Combinacao() {
    }

    /** Cria uma sugestão ainda sem resposta do receptor. */
    public Combinacao(String doacaoId, String solicitacaoId, Instant agora) {
        this.doacaoId = doacaoId;
        this.solicitacaoId = solicitacaoId;
        this.situacao = SituacaoCombinacao.SUGERIDA;
        this.dataGeracao = agora;
    }

    public boolean ehSugerida() {
        return situacao == SituacaoCombinacao.SUGERIDA;
    }

    public void aceitar() {
        responder(SituacaoCombinacao.ACEITA);
    }

    public void recusar() {
        responder(SituacaoCombinacao.RECUSADA);
    }

    private void responder(SituacaoCombinacao resposta) {
        if (!ehSugerida()) {
            throw new IllegalStateException("Só uma combinação sugerida pode ser respondida.");
        }
        this.situacao = resposta;
    }

    public String getId() {
        return id;
    }

    public String getDoacaoId() {
        return doacaoId;
    }

    public String getSolicitacaoId() {
        return solicitacaoId;
    }

    public SituacaoCombinacao getSituacao() {
        return situacao;
    }

    public Instant getDataGeracao() {
        return dataGeracao;
    }
}
