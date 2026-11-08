package br.pucminas.doapp.service;

import java.text.Normalizer;
import java.util.Locale;

import org.springframework.stereotype.Component;

import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.Localizacao;
import br.pucminas.doapp.model.Solicitacao;

/** Decide se uma doação atende a um pedido: mesma categoria e mesma cidade, entre pessoas diferentes. */
@Component
public class RegrasCombinacao {

    public boolean compativeis(Doacao doacao, Solicitacao solicitacao) {
        return doacao.ehDisponivel()
                && solicitacao.ehAberta()
                && !doacao.getDoadorId().equals(solicitacao.getReceptorId())
                && doacao.getCategoriaId() != null
                && doacao.getCategoriaId().equals(solicitacao.getCategoriaId())
                && mesmaCidade(doacao.getLocalizacao(), solicitacao.getLocalizacao());
    }

    private static boolean mesmaCidade(Localizacao a, Localizacao b) {
        return a != null && b != null && a.cidade() != null && b.cidade() != null
                && normalizar(a.cidade()).equals(normalizar(b.cidade()));
    }

    /** A cidade é digitada à mão: "São Paulo" e "sao paulo " são a mesma. */
    private static String normalizar(String cidade) {
        return Normalizer.normalize(cidade.strip(), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT);
    }
}
