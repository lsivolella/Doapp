package br.pucminas.doapp.repository;

import java.util.List;
import java.util.regex.Pattern;

import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoOperations;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;

import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.SituacaoDoacao;
import br.pucminas.doapp.service.TextoBusca;

public class DoacaoBuscaOperacoesImpl implements DoacaoBuscaOperacoes {

    private final MongoOperations mongo;

    public DoacaoBuscaOperacoesImpl(MongoOperations mongo) {
        this.mongo = mongo;
    }

    @Override
    public List<Doacao> buscar(DoacaoFiltro filtro, int limite) {
        var criterios = Criteria.where("situacao")
                .in(SituacaoDoacao.DISPONIVEL, SituacaoDoacao.RESERVADA)
                .and("deletadoEm").is(null);

        if (filtro.temTexto()) {
            // Cada palavra precisa aparecer em algum campo, em qualquer ordem e no
            // singular ou no plural (veja TextoBusca.palavrasDaBusca).
            criterios.andOperator(TextoBusca.palavrasDaBusca(filtro.texto()).stream()
                    .map(palavra -> new Criteria().orOperator(
                            Criteria.where("titulo").regex(palavra),
                            Criteria.where("descricao").regex(palavra),
                            Criteria.where("tags").regex(palavra)))
                    .toList());
        }
        if (filtro.temCategoria()) {
            criterios.and("categoriaId").is(filtro.categoriaId());
        }
        if (filtro.temCidade()) {
            criterios.and("localizacao.cidade").regex(cidadeExata(filtro.cidade()));
        }

        Query consulta = Query.query(criterios)
                .with(Sort.by(Sort.Direction.DESC, "publicadaEm"))
                .limit(limite);
        return mongo.find(consulta, Doacao.class);
    }

    /** Casa a cidade inteira sem diferenciar acento nem maiúsculas. */
    private static Pattern cidadeExata(String cidade) {
        return Pattern.compile("^" + TextoBusca.comoRegex(cidade).pattern() + "$",
                Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
    }
}
