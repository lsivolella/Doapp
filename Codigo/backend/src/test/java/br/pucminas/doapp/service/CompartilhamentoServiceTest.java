package br.pucminas.doapp.service;

import static br.pucminas.doapp.service.DoacaoFixtures.AGORA;
import static br.pucminas.doapp.service.DoacaoFixtures.rascunho;
import static br.pucminas.doapp.service.DoacaoFixtures.rascunhoCompleto;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.time.Duration;
import java.util.Optional;

import org.junit.jupiter.api.Test;

import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.Localizacao;
import br.pucminas.doapp.model.Solicitacao;
import br.pucminas.doapp.repository.DoacaoRepository;
import br.pucminas.doapp.repository.SolicitacaoRepository;
import br.pucminas.doapp.service.compartilhamento.CompartilhamentoService;

class CompartilhamentoServiceTest {

    private final DoacaoRepository doacoes = mock(DoacaoRepository.class);
    private final SolicitacaoRepository solicitacoes = mock(SolicitacaoRepository.class);
    private final CompartilhamentoService servico = new CompartilhamentoService(doacoes, solicitacoes, "https://doapp.app/");

    private Doacao publicada() {
        Doacao doacao = rascunhoCompleto("d1", "maria");
        doacao.publicar(AGORA, Duration.ofDays(30));
        when(doacoes.findById("d1")).thenReturn(Optional.of(doacao));
        return doacao;
    }

    @Test
    void doacaoDisponivelTemTituloFotoEBairroNaPrevia() {
        publicada();

        String html = servico.doacao("d1");

        assertThat(html)
                .contains("<meta property=\"og:title\" content=\"Cachecol vermelho · Doação no Doapp\">")
                .contains("Doação gratuita em Ipiranga, Belo Horizonte.")
                .contains("<meta property=\"og:image\" content=\"https://doapp.app/api/fotos/d1/f1.jpg\">")
                .contains("<meta property=\"og:url\" content=\"https://doapp.app/doacoes/d1\">")
                .contains("<meta http-equiv=\"refresh\" content=\"0; url=https://doapp.app/doacoes/d1\">");
    }

    @Test
    void previaNuncaMostraQuemDoa() {
        publicada();

        assertThat(servico.doacao("d1")).doesNotContain("maria");
    }

    @Test
    void doacaoEntregueOuRascunhoTemPreviaNeutra() {
        Doacao doacao = publicada();
        doacao.cancelar(AGORA);

        assertThat(servico.doacao("d1")).doesNotContain("Cachecol").doesNotContain("og:image")
                .contains("Esta doação não está mais disponível");

        when(doacoes.findById("d2")).thenReturn(Optional.of(rascunho("d2", "maria")));
        assertThat(servico.doacao("d2")).contains("Esta doação não está mais disponível");
    }

    @Test
    void doacaoQueNaoExisteAindaLevaParaOApp() {
        assertThat(servico.doacao("nao-existe"))
                .contains("Doapp: doe e receba perto de você")
                .contains("url=https://doapp.app/doacoes/nao-existe");
    }

    @Test
    void pedidoAbertoNaoMostraQuemPediu() {
        Solicitacao pedido = SolicitacaoFixtures.solicitacao("p1", "receptora-sophia");
        pedido.setLocalizacao(new Localizacao("Barreiro", "Belo Horizonte"));
        when(solicitacoes.findById("p1")).thenReturn(Optional.of(pedido));

        String html = servico.pedido("p1");

        assertThat(html)
                .contains("Alguém precisa de: Roupas de frio para crianças")
                .contains("Pedido em Barreiro, Belo Horizonte.")
                .contains("https://doapp.app/pedidos/p1")
                .doesNotContain("sophia");
    }

    @Test
    void pedidoEncerradoTemPreviaNeutra() {
        Solicitacao pedido = SolicitacaoFixtures.solicitacao("p1", "receptor");
        pedido.cancelar(AGORA);
        when(solicitacoes.findById("p1")).thenReturn(Optional.of(pedido));

        assertThat(servico.pedido("p1")).doesNotContain("Roupas de frio").contains("já foi atendido ou encerrado");
    }

    @Test
    void textoDoUsuarioEEscapadoNoHtml() {
        Doacao doacao = publicada();
        doacao.setTitulo("Brinquedo <script>alert(1)</script> \"novo\"");

        assertThat(servico.doacao("d1"))
                .doesNotContain("<script>")
                .contains("Brinquedo &lt;script&gt;alert(1)&lt;/script&gt; &quot;novo&quot;");
    }
}
