package br.pucminas.doapp.repository;

import java.time.Instant;

import org.springframework.data.mongodb.core.MongoOperations;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;

import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.SituacaoDoacao;

public class DoacaoReservaOperacoesImpl implements DoacaoReservaOperacoes {

    private final MongoOperations mongo;

    public DoacaoReservaOperacoesImpl(MongoOperations mongo) {
        this.mongo = mongo;
    }

    @Override
    public boolean reservarSeDisponivel(String doacaoId, String reservaId, String receptorId, Instant agora) {
        Query disponivel = Query.query(Criteria.where("_id").is(doacaoId).and("situacao").is(SituacaoDoacao.DISPONIVEL)
                .and("deletadoEm").is(null));
        Update reservada = new Update()
                .set("situacao", SituacaoDoacao.RESERVADA)
                .set("reservaId", reservaId)
                .set("receptorId", receptorId)
                .set("reservadaEm", agora)
                .set("atualizadaEm", agora);
        return mongo.updateFirst(disponivel, reservada, Doacao.class).getModifiedCount() == 1;
    }
}
