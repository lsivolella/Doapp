package br.pucminas.doapp.repository;

import java.util.Comparator;
import java.util.List;
import java.util.regex.Pattern;

import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoOperations;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;

import br.pucminas.doapp.model.SituacaoSolicitacao;
import br.pucminas.doapp.model.Solicitacao;
import br.pucminas.doapp.model.Urgencia;
import br.pucminas.doapp.service.TextoBusca;

public class SolicitacaoBuscaOperacoesImpl implements SolicitacaoBuscaOperacoes {

    private final MongoOperations mongo;

    public SolicitacaoBuscaOperacoesImpl(MongoOperations mongo) {
        this.mongo = mongo;
    }

    @Override
    public List<Solicitacao> buscar(SolicitacaoFiltro filtro, int limite) {
        var criterios = Criteria.where("situacao").is(SituacaoSolicitacao.ABERTA)
                .and("deletadoEm").is(null);

        if (filtro.temTexto()) {
            // Cada palavra precisa aparecer em algum campo, em qualquer ordem e no
            // singular ou no plural (veja TextoBusca.palavrasDaBusca).
            criterios.andOperator(TextoBusca.palavrasDaBusca(filtro.texto()).stream()
                    .map(palavra -> new Criteria().orOperator(
                            Criteria.where("titulo").regex(palavra),
                            Criteria.where("descricao").regex(palavra)))
                    .toList());
        }
        if (filtro.temCategoria()) {
            criterios.and("categoriaId").is(filtro.categoriaId());
        }
        if (filtro.temCidade()) {
            criterios.and("localizacao.cidade").regex(cidadeExata(filtro.cidade()));
        }
        if (filtro.temUrgencia()) {
            criterios.and("urgencia").is(filtro.urgencia());
        }

        // Busca os mais recentes que batem com os filtros e, em memória, coloca
        // os urgentes primeiro (RF15). A ordenação por urgência fica em Java
        // porque o enum é gravado por nome, e a ordem alfabética não reflete a
        // prioridade ALTA > MEDIA > BAIXA.
        Query consulta = Query.query(criterios)
                .with(Sort.by(Sort.Direction.DESC, "dataCadastro"))
                .limit(limite);
        return mongo.find(consulta, Solicitacao.class).stream()
                .sorted(Comparator.comparingInt(SolicitacaoBuscaOperacoesImpl::prioridade))
                .toList();
    }

    private static int prioridade(Solicitacao solicitacao) {
        Urgencia urgencia = solicitacao.getUrgencia();
        // Quanto menor o número, mais no topo: ALTA (0), MEDIA (1), BAIXA (2).
        return urgencia == null ? Urgencia.values().length : Urgencia.ALTA.ordinal() - urgencia.ordinal();
    }

    private static Pattern cidadeExata(String cidade) {
        return Pattern.compile("^" + TextoBusca.comoRegex(cidade).pattern() + "$",
                Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    }
}
