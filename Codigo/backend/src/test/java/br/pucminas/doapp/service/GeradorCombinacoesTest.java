package br.pucminas.doapp.service;

import static br.pucminas.doapp.service.DoacaoFixtures.AGORA;
import static br.pucminas.doapp.service.DoacaoFixtures.RELOGIO;
import static br.pucminas.doapp.service.DoacaoFixtures.rascunhoCompleto;
import static br.pucminas.doapp.service.SolicitacaoFixtures.solicitacao;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Duration;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.dao.DuplicateKeyException;

import br.pucminas.doapp.model.Combinacao;
import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.Localizacao;
import br.pucminas.doapp.model.SituacaoDoacao;
import br.pucminas.doapp.model.SituacaoSolicitacao;
import br.pucminas.doapp.model.Solicitacao;
import br.pucminas.doapp.repository.CombinacaoRepository;
import br.pucminas.doapp.repository.DoacaoRepository;
import br.pucminas.doapp.repository.SolicitacaoRepository;

@ExtendWith(MockitoExtension.class)
class GeradorCombinacoesTest {

    private static final String CATEGORIA = SolicitacaoFixtures.ROUPAS.getId();

    @Mock
    private CombinacaoRepository combinacoes;

    @Mock
    private DoacaoRepository doacoes;

    @Mock
    private SolicitacaoRepository solicitacoes;

    @Mock
    private NotificacaoService notificacoes;

    private GeradorCombinacoes gerador;
    private Doacao doacao;
    private Solicitacao pedido;

    @BeforeEach
    void criar() {
        gerador = new GeradorCombinacoes(combinacoes, doacoes, solicitacoes, new RegrasCombinacao(), notificacoes,
                RELOGIO);
        doacao = rascunhoCompleto("d1", "doador-1");
        doacao.publicar(AGORA, Duration.ofDays(30));
        pedido = pedidoEm("s1", "Belo Horizonte");
    }

    private static Solicitacao pedidoEm(String id, String cidade) {
        Solicitacao solicitacao = solicitacao(id, "receptor-1");
        solicitacao.setLocalizacao(new Localizacao("Centro", cidade));
        return solicitacao;
    }

    @Test
    void doacaoPublicadaGeraSoParaOsPedidosCompativeis() {
        when(solicitacoes.findBySituacaoAndCategoriaIdAndDeletadoEmIsNull(SituacaoSolicitacao.ABERTA, CATEGORIA))
                .thenReturn(List.of(pedido, pedidoEm("s2", "Contagem")));

        gerador.paraDoacao(doacao);

        var salva = ArgumentCaptor.forClass(Combinacao.class);
        verify(combinacoes).save(salva.capture());
        assertThat(salva.getValue().getDoacaoId()).isEqualTo("d1");
        assertThat(salva.getValue().getSolicitacaoId()).isEqualTo("s1");
        assertThat(salva.getValue().getDataGeracao()).isEqualTo(AGORA);
        verify(notificacoes).avisarCombinacoes(pedido, List.of(doacao));
    }

    @Test
    void pedidoGeraParaAsDoacoesDisponiveisCompativeis() {
        when(doacoes.findBySituacaoAndCategoriaIdAndDeletadoEmIsNull(SituacaoDoacao.DISPONIVEL, CATEGORIA)).thenReturn(List.of(doacao));

        gerador.paraSolicitacao(pedido);

        verify(combinacoes).save(any(Combinacao.class));
        verify(notificacoes).avisarCombinacoes(pedido, List.of(doacao));
    }

    @Test
    void naoRepeteOParQueJaFoiSugerido() {
        when(doacoes.findBySituacaoAndCategoriaIdAndDeletadoEmIsNull(SituacaoDoacao.DISPONIVEL, CATEGORIA)).thenReturn(List.of(doacao));
        when(combinacoes.existsByDoacaoIdAndSolicitacaoId("d1", "s1")).thenReturn(true);

        gerador.paraSolicitacao(pedido);

        verify(combinacoes, never()).save(any());
        verify(notificacoes).avisarCombinacoes(pedido, List.of());
    }

    @Test
    void parJaSugeridoNaoAvisaDeNovoAoPublicar() {
        when(solicitacoes.findBySituacaoAndCategoriaIdAndDeletadoEmIsNull(SituacaoSolicitacao.ABERTA, CATEGORIA)).thenReturn(List.of(pedido));
        when(combinacoes.existsByDoacaoIdAndSolicitacaoId("d1", "s1")).thenReturn(true);

        gerador.paraDoacao(doacao);

        verify(notificacoes, never()).avisarCombinacoes(any(), any());
    }

    @Test
    void duasGeracoesSimultaneasNaoDaoErroNemAvisoRepetido() {
        when(doacoes.findBySituacaoAndCategoriaIdAndDeletadoEmIsNull(SituacaoDoacao.DISPONIVEL, CATEGORIA)).thenReturn(List.of(doacao));
        when(combinacoes.save(any())).thenThrow(new DuplicateKeyException("par repetido"));

        assertThatCode(() -> gerador.paraSolicitacao(pedido)).doesNotThrowAnyException();
        verify(notificacoes).avisarCombinacoes(pedido, List.of());
    }

    @Test
    void falhaNoBancoNaoImpedeAPublicacao() {
        when(solicitacoes.findBySituacaoAndCategoriaIdAndDeletadoEmIsNull(SituacaoSolicitacao.ABERTA, CATEGORIA))
                .thenThrow(new DataAccessResourceFailureException("sem conexão"));

        assertThatCode(() -> gerador.paraDoacao(doacao)).doesNotThrowAnyException();
    }
}
