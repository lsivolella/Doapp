package br.pucminas.doapp.service;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class TextoBuscaTest {

    @Test
    void normalizaRemovendoAcentoEMaiuscula() {
        assertThat(TextoBusca.normalizar("  Cadeira de ESCRITÓRIO ")).isEqualTo("cadeira de escritorio");
    }

    @Test
    void normalizarDeNuloContinuaNulo() {
        assertThat(TextoBusca.normalizar(null)).isNull();
    }

    @Test
    void comparaIgnorandoAcentoEMaiuscula() {
        assertThat(TextoBusca.iguais("São Paulo", "sao paulo")).isTrue();
        assertThat(TextoBusca.iguais("Belo Horizonte", "Contagem")).isFalse();
        assertThat(TextoBusca.iguais(null, "qualquer")).isFalse();
    }

    @Test
    void regexCasaIgnorandoAcentoEMaiuscula() {
        var padrao = TextoBusca.comoRegex("cadeira");

        assertThat(padrao.matcher("Cadeira de balanço").find()).isTrue();
        assertThat(padrao.matcher("CADÉIRA antiga").find()).isTrue();
        assertThat(padrao.matcher("mesa de jantar").find()).isFalse();
    }

    @Test
    void regexTrataTermoComoLiteral() {
        var padrao = TextoBusca.comoRegex("c++ (livro)");

        assertThat(padrao.matcher("Livro de C++ (livro) usado").find()).isTrue();
        assertThat(padrao.matcher("qualquer caractere").find()).isFalse();
    }
}
