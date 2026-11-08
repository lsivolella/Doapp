package br.pucminas.doapp.service;

import static br.pucminas.doapp.service.DoacaoFixtures.AGORA;
import static br.pucminas.doapp.service.DoacaoFixtures.rascunhoCompleto;
import static br.pucminas.doapp.service.SolicitacaoFixtures.solicitacao;
import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.Localizacao;
import br.pucminas.doapp.model.Solicitacao;

class RegrasCombinacaoTest {

    private final RegrasCombinacao regras = new RegrasCombinacao();

    private Doacao doacao;
    private Solicitacao pedido;

    @BeforeEach
    void criarPar() {
        doacao = rascunhoCompleto("d1", "doador-1");
        doacao.publicar(AGORA, Duration.ofDays(30));
        pedido = solicitacao("s1", "receptor-1");
        pedido.setLocalizacao(new Localizacao("Savassi", "Belo Horizonte"));
    }

    @Test
    void mesmaCategoriaEMesmaCidadeSaoCompativeis() {
        assertThat(regras.compativeis(doacao, pedido)).isTrue();
    }

    @Test
    void cidadeIgnoraAcentoMaiusculasEEspacos() {
        doacao.setLocalizacao(new Localizacao("Centro", "São Paulo"));
        pedido.setLocalizacao(new Localizacao("Sé", "  sao PAULO "));

        assertThat(regras.compativeis(doacao, pedido)).isTrue();
    }

    @Test
    void categoriaDiferenteNaoCombina() {
        pedido.setCategoriaId("cat-livros");

        assertThat(regras.compativeis(doacao, pedido)).isFalse();
    }

    @Test
    void cidadeDiferenteNaoCombina() {
        pedido.setLocalizacao(new Localizacao("Centro", "Contagem"));

        assertThat(regras.compativeis(doacao, pedido)).isFalse();
    }

    @Test
    void pedidoSemLocalizacaoNaoCombina() {
        pedido.setLocalizacao(null);

        assertThat(regras.compativeis(doacao, pedido)).isFalse();
    }

    @Test
    void ninguemRecebeSugestaoDaPropriaDoacao() {
        Solicitacao proprio = solicitacao("s2", "doador-1");
        proprio.setLocalizacao(new Localizacao("Savassi", "Belo Horizonte"));

        assertThat(regras.compativeis(doacao, proprio)).isFalse();
    }

    @Test
    void doacaoQueNaoEstaDisponivelNaoCombina() {
        assertThat(regras.compativeis(rascunhoCompleto("d2", "doador-1"), pedido)).isFalse();
    }

    @Test
    void pedidoEncerradoNaoCombina() {
        pedido.cancelar(AGORA);

        assertThat(regras.compativeis(doacao, pedido)).isFalse();
    }
}
