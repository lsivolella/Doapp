package br.pucminas.doapp.service;

import static br.pucminas.doapp.service.DoacaoFixtures.AGORA;
import static br.pucminas.doapp.service.DoacaoFixtures.rascunhoCompleto;
import static br.pucminas.doapp.service.SolicitacaoFixtures.solicitacao;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import br.pucminas.doapp.dto.CombinacaoResposta;
import br.pucminas.doapp.dto.ReservaResposta;
import br.pucminas.doapp.exception.ConflitoException;
import br.pucminas.doapp.exception.RecursoNaoEncontradoException;
import br.pucminas.doapp.model.Combinacao;
import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.Localizacao;
import br.pucminas.doapp.model.Reserva;
import br.pucminas.doapp.model.SituacaoCombinacao;
import br.pucminas.doapp.model.SituacaoSolicitacao;
import br.pucminas.doapp.model.Solicitacao;
import br.pucminas.doapp.model.Urgencia;
import br.pucminas.doapp.repository.CombinacaoRepository;
import br.pucminas.doapp.repository.DoacaoRepository;
import br.pucminas.doapp.repository.ReservaRepository;
import br.pucminas.doapp.repository.SolicitacaoRepository;

@ExtendWith(MockitoExtension.class)
class CombinacaoServiceTest {

    private static final String RECEPTOR = "receptor-1";

    @Mock
    private CombinacaoRepository combinacoes;

    @Mock
    private SolicitacaoRepository solicitacoes;

    @Mock
    private DoacaoRepository doacoes;

    @Mock
    private CategoriaService categorias;

    @Mock
    private ControleAcessoService acesso;

    @Mock
    private ReservaRepository reservas;

    @Mock
    private ReservaService reservaService;

    private CombinacaoService service;

    @BeforeEach
    void criarServico() {
        service = new CombinacaoService(combinacoes, solicitacoes, doacoes, categorias, new RegrasCombinacao(), acesso, reservas, reservaService);
        lenient().when(acesso.idUsuarioAtual()).thenReturn(RECEPTOR);
        lenient().when(categorias.procurar(any())).thenReturn(Optional.empty());
        lenient().when(doacoes.findAllById(any())).thenReturn(List.of(disponivel("d1"), disponivel("d2")));
    }

    private static Doacao disponivel(String id) {
        Doacao doacao = rascunhoCompleto(id, "doador-1");
        doacao.publicar(AGORA, Duration.ofDays(30));
        return doacao;
    }

    private static Solicitacao pedido(String id, Urgencia urgencia) {
        Solicitacao pedido = solicitacao(id, RECEPTOR);
        pedido.setUrgencia(urgencia);
        pedido.setLocalizacao(new Localizacao("Savassi", "Belo Horizonte"));
        return pedido;
    }

    private static Combinacao sugestao(String id, String doacaoId, String pedidoId, Instant geracao) {
        var combinacao = new Combinacao(doacaoId, pedidoId, geracao);
        ReflectionTestUtils.setField(combinacao, "id", id);
        return combinacao;
    }

    private void comPedidos(Solicitacao... pedidos) {
        when(solicitacoes.findByReceptorIdAndSituacaoAndDeletadoEmIsNull(RECEPTOR, SituacaoSolicitacao.ABERTA)).thenReturn(List.of(pedidos));
    }

    private void comSugestoes(Combinacao... sugestoes) {
        when(combinacoes.findBySolicitacaoIdInAndSituacao(any(), any())).thenReturn(List.of(sugestoes));
    }

    @Test
    void urgentesVemPrimeiroEDepoisAsMaisRecentes() {
        comPedidos(pedido("baixa", Urgencia.BAIXA), pedido("alta", Urgencia.ALTA));
        comSugestoes(
                sugestao("c1", "d1", "baixa", AGORA.plusSeconds(60)),
                sugestao("c2", "d1", "alta", AGORA),
                sugestao("c3", "d2", "alta", AGORA.plusSeconds(30)));

        assertThat(service.listar(null)).extracting(CombinacaoResposta::id).containsExactly("c3", "c2", "c1");
    }

    @Test
    void trazADoacaoEOPedidoSemIdentificarNinguem() {
        comPedidos(pedido("s1", Urgencia.ALTA));
        comSugestoes(sugestao("c1", "d1", "s1", AGORA));

        CombinacaoResposta sugestao = service.listar(null).getFirst();

        assertThat(sugestao.situacao()).isEqualTo(SituacaoCombinacao.SUGERIDA);
        assertThat(sugestao.doacao().titulo()).isEqualTo("Cachecol vermelho");
        assertThat(sugestao.pedido().id()).isEqualTo("s1");
        assertThat(sugestao.toString()).doesNotContain("doador-1", RECEPTOR);
    }

    @Test
    void filtraPorUmPedidoDoUsuario() {
        comPedidos(pedido("s1", Urgencia.ALTA), pedido("s2", Urgencia.ALTA));
        comSugestoes(sugestao("c2", "d1", "s2", AGORA));

        assertThat(service.listar("s2")).extracting(CombinacaoResposta::id).containsExactly("c2");
    }

    @Test
    void pedidoDeOutraPessoaNaoTrazNada() {
        comPedidos(pedido("s1", Urgencia.ALTA));

        assertThat(service.listar("pedido-alheio")).isEmpty();
    }

    @Test
    void escondeADoacaoQueDeixouDeEstarDisponivel() {
        comPedidos(pedido("s1", Urgencia.ALTA));
        comSugestoes(sugestao("c1", "d1", "s1", AGORA));
        Doacao reservada = disponivel("d1");
        reservada.reservar("r1", "outra-pessoa", AGORA);
        when(doacoes.findAllById(any())).thenReturn(List.of(reservada));

        assertThat(service.listar(null)).isEmpty();
    }

    @Test
    void escondeOQueDeixouDeCombinarDepoisDaEdicaoDoPedido() {
        Solicitacao editado = pedido("s1", Urgencia.ALTA);
        editado.setLocalizacao(new Localizacao("Centro", "Contagem"));
        comPedidos(editado);
        comSugestoes(sugestao("c1", "d1", "s1", AGORA));

        assertThat(service.listar(null)).isEmpty();
    }

    private Combinacao comSugestaoDe(String dono) {
        Combinacao combinacao = sugestao("c1", "d1", "s1", AGORA);
        lenient().when(combinacoes.findById("c1")).thenReturn(Optional.of(combinacao));
        lenient().when(solicitacoes.findById("s1")).thenReturn(Optional.of(solicitacao("s1", dono)));
        return combinacao;
    }

    @Test
    void aceitarPedeOItemEMarcaASugestao() {
        Combinacao combinacao = comSugestaoDe(RECEPTOR);
        ReservaResposta pedido = mock(ReservaResposta.class);
        when(reservas.findByDoacaoIdAndReceptorId("d1", RECEPTOR)).thenReturn(Optional.empty());
        when(reservaService.pedir("d1")).thenReturn(pedido);

        assertThat(service.aceitar("c1")).isSameAs(pedido);

        assertThat(combinacao.getSituacao()).isEqualTo(SituacaoCombinacao.ACEITA);
        verify(combinacoes).save(combinacao);
    }

    @Test
    void aceitarQuandoJaPediuAproveitaOPedidoExistente() {
        Combinacao combinacao = comSugestaoDe(RECEPTOR);
        Reserva existente = new Reserva("d1", RECEPTOR, AGORA);
        ReflectionTestUtils.setField(existente, "id", "r1");
        ReservaResposta pedido = mock(ReservaResposta.class);
        when(reservas.findByDoacaoIdAndReceptorId("d1", RECEPTOR)).thenReturn(Optional.of(existente));
        when(reservaService.buscar("r1")).thenReturn(pedido);

        assertThat(service.aceitar("c1")).isSameAs(pedido);

        assertThat(combinacao.getSituacao()).isEqualTo(SituacaoCombinacao.ACEITA);
        verify(reservaService, never()).pedir(any());
    }

    @Test
    void seADoacaoNaoEstaMaisDisponivelASugestaoNaoEMarcada() {
        Combinacao combinacao = comSugestaoDe(RECEPTOR);
        when(reservas.findByDoacaoIdAndReceptorId("d1", RECEPTOR)).thenReturn(Optional.empty());
        when(reservaService.pedir("d1")).thenThrow(new ConflitoException("Esta doação não está mais disponível."));

        assertThatThrownBy(() -> service.aceitar("c1")).isInstanceOf(ConflitoException.class);

        assertThat(combinacao.ehSugerida()).isTrue();
        verify(combinacoes, never()).save(any());
    }

    @Test
    void recusarGravaARespostaSemCriarPedido() {
        Combinacao combinacao = comSugestaoDe(RECEPTOR);

        service.recusar("c1");

        assertThat(combinacao.getSituacao()).isEqualTo(SituacaoCombinacao.RECUSADA);
        verify(combinacoes).save(combinacao);
        verify(reservaService, never()).pedir(any());
    }

    @Test
    void sugestaoDeOutraPessoaNaoExisteParaQuemPergunta() {
        comSugestaoDe("outra-pessoa");

        assertThatThrownBy(() -> service.aceitar("c1")).isInstanceOf(RecursoNaoEncontradoException.class);
        assertThatThrownBy(() -> service.recusar("c1")).isInstanceOf(RecursoNaoEncontradoException.class);
    }

    @Test
    void naoRespondeDuasVezes() {
        comSugestaoDe(RECEPTOR).recusar();

        assertThatThrownBy(() -> service.aceitar("c1")).isInstanceOf(ConflitoException.class);
    }
}
