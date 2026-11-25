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

    private static boolean casaTodas(String termo, String texto) {
        return TextoBusca.palavrasDaBusca(termo).stream().allMatch(padrao -> padrao.matcher(texto).find());
    }

    @Test
    void buscaEncontraSingularEPlural() {
        assertThat(casaTodas("carrinhos", "Carrinho de bebê dobrável")).isTrue();
        assertThat(casaTodas("carrinho", "Dois carrinhos de boneca")).isTrue();
        assertThat(casaTodas("colchões", "Berço com colchão")).isTrue();
        assertThat(casaTodas("lençóis", "Jogo de lençol casal")).isTrue();
        assertThat(casaTodas("coberta", "Cobertores para minha mãe")).isTrue();
    }

    @Test
    void buscaProcuraCadaPalavraEmQualquerOrdem() {
        assertThat(casaTodas("roupa de frio", "Roupas de frio para 24 crianças")).isTrue();
        assertThat(casaTodas("carrinhos de bebe", "Carrinho leve para bebê")).isTrue();
        assertThat(casaTodas("bebe carrinho", "Carrinho leve para bebê")).isTrue();
        assertThat(casaTodas("carrinho de mão", "Carrinho de bebê")).isFalse();
    }

    @Test
    void buscaIgnoraPalavrasDeLigacao() {
        assertThat(TextoBusca.palavrasDaBusca("casaco para a escola")).hasSize(2);
        assertThat(TextoBusca.palavrasDaBusca("de")).singleElement()
                .satisfies(padrao -> assertThat(padrao.matcher("Mesa de jantar").find()).isTrue());
        assertThat(TextoBusca.palavrasDaBusca("   ")).isEmpty();
    }

    @Test
    void radicalTiraPluralESoCortaVogalDePalavraLonga() {
        assertThat(TextoBusca.radical("carrinhos")).isEqualTo("carrinh");
        assertThat(TextoBusca.radical("cobertores")).isEqualTo("cobertor");
        assertThat(TextoBusca.radical("roupas")).isEqualTo("roupa");
        assertThat(TextoBusca.radical("casa")).isEqualTo("casa");
        assertThat(TextoBusca.radical("luzes")).isEqualTo("luz");
    }
}
