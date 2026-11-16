package br.pucminas.doapp.repository;

import org.springframework.data.mongodb.core.MongoOperations;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;

import br.pucminas.doapp.model.Mensagem;

public class MensagemLeituraOperacoesImpl implements MensagemLeituraOperacoes {

    private final MongoOperations mongo;

    public MensagemLeituraOperacoesImpl(MongoOperations mongo) {
        this.mongo = mongo;
    }

    @Override
    public long marcarComoLidas(String conversaId, String leitorId) {
        Query naoLidas = Query.query(Criteria.where("conversaId").is(conversaId)
                .and("remetenteId").ne(leitorId)
                .and("lida").is(false));
        return mongo.updateMulti(naoLidas, Update.update("lida", true), Mensagem.class).getModifiedCount();
    }
}
