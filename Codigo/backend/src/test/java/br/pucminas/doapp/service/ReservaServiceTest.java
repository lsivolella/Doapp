package br.pucminas.doapp.service;

import static br.pucminas.doapp.service.DoacaoFixtures.AGORA;
import static br.pucminas.doapp.service.DoacaoFixtures.RELOGIO;
import static br.pucminas.doapp.service.DoacaoFixtures.rascunhoCompleto;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.contains;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Duration;
import java.util.EnumSet;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.test.util.ReflectionTestUtils;

import br.pucminas.doapp.exception.AcessoNegadoException;
import br.pucminas.doapp.exception.ConflitoException;
import br.pucminas.doapp.model.ConfirmacaoEntrega;
import br.pucminas.doapp.exception.MuitasTentativasException;
import br.pucminas.doapp.exception.DadosInvalidosException;
import br.pucminas.doapp.exception.RecursoNaoEncontradoException;
import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.LocalizacaoConta;
import br.pucminas.doapp.model.Reserva;
import br.pucminas.doapp.model.SituacaoDoacao;
import br.pucminas.doapp.model.SituacaoReserva;
import br.pucminas.doapp.model.TipoConta;
import br.pucminas.doapp.model.Usuario;
import br.pucminas.doapp.repository.DoacaoRepository;
import br.pucminas.doapp.repository.ReservaRepository;
import br.pucminas.doapp.repository.UsuarioRepository;

@ExtendWith(MockitoExtension.class)
class ReservaServiceTest {

    private static final String DOADOR = "doador-1";
    private static final String RECEPTOR = "receptor-1";
    private static final String OUTRO = "receptor-2";

    @Mock
    private ReservaRepository reservas;

    @Mock
    private DoacaoRepository doacoes;

    @Mock
    private UsuarioRepository usuarios;

    @Mock
    private ControleAcessoService acesso;

    @Mock
    private NotificacaoService notificacoes;

    @Mock
    private CodigoEntrega codigos;

    private final LimiteTentativas limite = new LimiteTentativas(RELOGIO);

    private ReservaService service;
    private Doacao doacao;

    @BeforeEach
    void criarServico() {
        service = new ReservaService(reservas, doacoes, usuarios, acesso, notificacoes, RELOGIO, codigos, limite);
        doacao = disponivel("d1");
        lenient().when(doacoes.findById("d1")).thenReturn(Optional.of(doacao));
        lenient().when(reservas.save(any())).thenAnswer(chamada -> chamada.getArgument(0));
        lenient().when(doacoes.save(any())).thenAnswer(chamada -> chamada.getArgument(0));
        lenient().when(usuarios.findById(RECEPTOR)).thenReturn(Optional.of(usuario(TipoConta.PESSOA_FISICA, "Maria da Silva")));
        lenient().when(codigos.gerar()).thenReturn("482913");
        entrarComo(RECEPTOR);
    }

    private void entrarComo(String usuarioId) {
        lenient().when(acesso.idUsuarioAtual()).thenReturn(usuarioId);
    }

    private static Doacao disponivel(String id) {
        Doacao doacao = rascunhoCompleto(id, DOADOR);
        doacao.publicar(AGORA, Duration.ofDays(30));
        return doacao;
    }

    private static Usuario usuario(TipoConta tipo, String nome) {
        return new Usuario(tipo, nome, "a@b.com", "3133334444", new LocalizacaoConta("Savassi", "Belo Horizonte", "MG"),
                "hash", AGORA);
    }

    private static Reserva reserva(String id, String receptorId, SituacaoReserva situacao) {
        var reserva = new Reserva("d1", receptorId, AGORA);
        ReflectionTestUtils.setField(reserva, "id", id);
        if (situacao == SituacaoReserva.CONFIRMADA || situacao == SituacaoReserva.ENTREGUE) {
            reserva.confirmar(AGORA, "482913");
        }
        if (situacao == SituacaoReserva.ENTREGUE) {
            reserva.entregar(AGORA);
        }
        if (situacao == SituacaoReserva.CANCELADA) {
            reserva.cancelar(AGORA);
        }
        return reserva;
    }

    private Reserva existente(String id, String receptorId, SituacaoReserva situacao) {
        Reserva reserva = reserva(id, receptorId, situacao);
        lenient().when(reservas.findById(id)).thenReturn(Optional.of(reserva));
        return reserva;
    }

    @Test
    void receptorPedeADoacaoDisponivel() {
        when(reservas.findByDoacaoIdAndReceptorId("d1", RECEPTOR)).thenReturn(Optional.empty());

        var resposta = service.pedir("d1");

        assertThat(resposta.situacao()).isEqualTo(SituacaoReserva.PENDENTE);
        assertThat(resposta.doacaoId()).isEqualTo("d1");
        assertThat(resposta.souReceptor()).isTrue();
        assertThat(resposta.receptorNome()).isNull();
        verify(reservas).save(any(Reserva.class));
    }

    @Test
    void doadorNaoPedeASuaPropriaDoacao() {
        entrarComo(DOADOR);

        assertThatThrownBy(() -> service.pedir("d1")).isInstanceOf(ConflitoException.class);
        verify(reservas, never()).save(any());
    }

    @Test
    void naoPedeDoacaoQueNaoEstaDisponivel() {
        doacao.reservar("r9", OUTRO, AGORA);

        assertThatThrownBy(() -> service.pedir("d1")).isInstanceOf(ConflitoException.class);
        verify(reservas, never()).save(any());
    }

    @Test
    void naoPedeDuasVezesEnquantoOPedidoValer() {
        when(reservas.findByDoacaoIdAndReceptorId("d1", RECEPTOR))
                .thenReturn(Optional.of(reserva("r1", RECEPTOR, SituacaoReserva.PENDENTE)));

        assertThatThrownBy(() -> service.pedir("d1")).isInstanceOf(ConflitoException.class);
    }

    @Test
    void quemCancelouPodePedirDeNovoNoMesmoDocumento() {
        Reserva cancelada = reserva("r1", RECEPTOR, SituacaoReserva.CANCELADA);
        when(reservas.findByDoacaoIdAndReceptorId("d1", RECEPTOR)).thenReturn(Optional.of(cancelada));

        var resposta = service.pedir("d1");

        assertThat(resposta.id()).isEqualTo("r1");
        assertThat(resposta.situacao()).isEqualTo(SituacaoReserva.PENDENTE);
    }

    @Test
    void pedidoSimultaneoDuplicadoVira409() {
        when(reservas.findByDoacaoIdAndReceptorId("d1", RECEPTOR)).thenReturn(Optional.empty());
        when(reservas.save(any())).thenThrow(new DuplicateKeyException("duplicado"));

        assertThatThrownBy(() -> service.pedir("d1")).isInstanceOf(ConflitoException.class);
    }

    @Test
    void rascunhoNaoPodeSerPedido() {
        Doacao rascunho = rascunhoCompleto("d2", DOADOR);
        when(doacoes.findById("d2")).thenReturn(Optional.of(rascunho));

        assertThatThrownBy(() -> service.pedir("d2")).isInstanceOf(RecursoNaoEncontradoException.class);
    }

    @Test
    void doadorListaOsPedidosComOPrimeiroNomeDoReceptor() {
        entrarComo(DOADOR);
        when(reservas.findByDoacaoIdAndSituacaoInOrderByCriadaEmAsc(eq("d1"), any()))
                .thenReturn(List.of(reserva("r1", RECEPTOR, SituacaoReserva.PENDENTE)));

        var pedidos = service.listarDaDoacao("d1");

        assertThat(pedidos).singleElement().satisfies(pedido -> {
            assertThat(pedido.receptorNome()).isEqualTo("Maria");
            assertThat(pedido.souDoador()).isTrue();
        });
    }

    @Test
    void instituicaoAparecePeloNomeCompleto() {
        entrarComo(DOADOR);
        when(usuarios.findById(OUTRO)).thenReturn(Optional.of(usuario(TipoConta.INSTITUICAO, "Bazar da Paróquia")));
        when(reservas.findByDoacaoIdAndSituacaoInOrderByCriadaEmAsc(eq("d1"), any()))
                .thenReturn(List.of(reserva("r2", OUTRO, SituacaoReserva.PENDENTE)));

        assertThat(service.listarDaDoacao("d1")).extracting("receptorNome").containsExactly("Bazar da Paróquia");
    }

    @Test
    void soODoadorListaOsPedidosDaDoacao() {
        assertThatThrownBy(() -> service.listarDaDoacao("d1")).isInstanceOf(AcessoNegadoException.class);
    }

    @Test
    void receptorVeOProprioPedidoSemOSeuNome() {
        existente("r1", RECEPTOR, SituacaoReserva.PENDENTE);

        var pedido = service.buscar("r1");

        assertThat(pedido.souReceptor()).isTrue();
        assertThat(pedido.receptorNome()).isNull();
    }

    @Test
    void quemNaoParticipaNaoSabeQueOPedidoExiste() {
        existente("r1", OUTRO, SituacaoReserva.PENDENTE);

        assertThatThrownBy(() -> service.buscar("r1")).isInstanceOf(RecursoNaoEncontradoException.class);
    }

    @Test
    void listaOsPedidosDoUsuario() {
        when(reservas.findByReceptorIdOrderByAtualizadaEmDesc(RECEPTOR))
                .thenReturn(List.of(reserva("r1", RECEPTOR, SituacaoReserva.PENDENTE)));

        assertThat(service.listarMinhas()).extracting("doacaoTitulo").containsExactly("Cachecol vermelho");
    }

    @Test
    void doadorConfirmaUmPedidoEOsOutrosSaoEncerrados() {
        entrarComo(DOADOR);
        Reserva escolhida = existente("r1", RECEPTOR, SituacaoReserva.PENDENTE);
        Reserva outra = reserva("r2", OUTRO, SituacaoReserva.PENDENTE);
        when(doacoes.reservarSeDisponivel("d1", "r1", RECEPTOR, AGORA)).thenReturn(true);
        when(reservas.findByDoacaoIdAndSituacaoInOrderByCriadaEmAsc("d1", EnumSet.of(SituacaoReserva.PENDENTE)))
                .thenReturn(List.of(outra));

        var resposta = service.confirmar("r1");

        assertThat(resposta.situacao()).isEqualTo(SituacaoReserva.CONFIRMADA);
        assertThat(escolhida.getConfirmadaEm()).isEqualTo(AGORA);
        assertThat(outra.getSituacao()).isEqualTo(SituacaoReserva.ENCERRADA);
        verify(reservas).saveAll(List.of(outra));
        verify(notificacoes).avisarSobreDoacao(eq(RECEPTOR), any(), contains("reservado para você"), any(), eq("/reservas/r1"));
        verify(notificacoes).avisarSobreDoacao(eq(OUTRO), any(), contains("outra pessoa"), any(), eq("/reservas/r2"));
    }

    @Test
    void pedirAvisaODoador() {
        when(reservas.findByDoacaoIdAndReceptorId("d1", RECEPTOR)).thenReturn(Optional.empty());

        service.pedir("d1");

        verify(notificacoes).avisarSobreDoacao(eq(DOADOR), any(), eq("Maria quer “%s”"), any(), any());
    }

    @Test
    void avisoAoDoadorAbreOPedidoDaPessoa() {
        when(reservas.findByDoacaoIdAndReceptorId("d1", RECEPTOR)).thenReturn(Optional.empty());
        when(reservas.save(any())).thenAnswer(chamada -> {
            Reserva salva = chamada.getArgument(0);
            ReflectionTestUtils.setField(salva, "id", "r9");
            return salva;
        });

        service.pedir("d1");

        verify(notificacoes).avisarSobreDoacao(eq(DOADOR), any(), any(), any(), eq("/reservas/r9"));
    }

    @Test
    void avisoSemNomeDeQuemPediuUsaAlguem() {
        when(usuarios.findById(RECEPTOR)).thenReturn(Optional.empty());
        when(reservas.findByDoacaoIdAndReceptorId("d1", RECEPTOR)).thenReturn(Optional.empty());

        service.pedir("d1");

        verify(notificacoes).avisarSobreDoacao(eq(DOADOR), any(), eq("Alguém quer “%s”"), any(), any());
    }

    @Test
    void listaOsPedidosDoUsuarioPorSituacao() {
        var situacoes = EnumSet.of(SituacaoReserva.ENTREGUE);
        when(reservas.findByReceptorIdAndSituacaoInOrderByAtualizadaEmDesc(RECEPTOR, situacoes))
                .thenReturn(List.of(reserva("r1", RECEPTOR, SituacaoReserva.ENTREGUE)));

        assertThat(service.listarMinhas(situacoes)).extracting("situacao").containsExactly(SituacaoReserva.ENTREGUE);
    }

    @Test
    void confirmarFalhaSeAOutraConfirmacaoVenceuNoBanco() {
        entrarComo(DOADOR);
        Reserva pedido = existente("r1", RECEPTOR, SituacaoReserva.PENDENTE);
        when(doacoes.reservarSeDisponivel(anyString(), anyString(), anyString(), any())).thenReturn(false);

        assertThatThrownBy(() -> service.confirmar("r1")).isInstanceOf(ConflitoException.class);
        assertThat(pedido.getSituacao()).isEqualTo(SituacaoReserva.PENDENTE);
        verify(reservas, never()).save(any());
    }

    @Test
    void falhaAoGravarOPedidoDesfazAReservaDaDoacao() {
        entrarComo(DOADOR);
        existente("r1", RECEPTOR, SituacaoReserva.PENDENTE);
        doacao.reservar("r1", RECEPTOR, AGORA);
        when(doacoes.reservarSeDisponivel("d1", "r1", RECEPTOR, AGORA)).thenReturn(true);
        when(reservas.save(any())).thenThrow(new IllegalStateException("banco fora do ar"));

        assertThatThrownBy(() -> service.confirmar("r1")).isInstanceOf(IllegalStateException.class);
        assertThat(doacao.getSituacao()).isEqualTo(SituacaoDoacao.DISPONIVEL);
        verify(doacoes).save(doacao);
    }

    @Test
    void soODoadorConfirma() {
        existente("r1", RECEPTOR, SituacaoReserva.PENDENTE);

        assertThatThrownBy(() -> service.confirmar("r1")).isInstanceOf(AcessoNegadoException.class);
        verify(doacoes, never()).reservarSeDisponivel(any(), any(), any(), any());
    }

    @Test
    void naoConfirmaPedidoQueNaoEstaPendente() {
        entrarComo(DOADOR);
        existente("r1", RECEPTOR, SituacaoReserva.CANCELADA);

        assertThatThrownBy(() -> service.confirmar("r1")).isInstanceOf(ConflitoException.class);
    }

    @Test
    void doadorRevogaAConfirmacaoEADoacaoVoltaAFicarDisponivel() {
        entrarComo(DOADOR);
        Reserva confirmada = existente("r1", RECEPTOR, SituacaoReserva.CONFIRMADA);
        doacao.reservar("r1", RECEPTOR, AGORA);

        var resposta = service.revogar("r1");

        assertThat(resposta.situacao()).isEqualTo(SituacaoReserva.REVOGADA);
        assertThat(confirmada.getEncerradaEm()).isEqualTo(AGORA);
        assertThat(doacao.getSituacao()).isEqualTo(SituacaoDoacao.DISPONIVEL);
        verify(doacoes).save(doacao);
    }

    @Test
    void naoRevogaPedidoPendente() {
        entrarComo(DOADOR);
        existente("r1", RECEPTOR, SituacaoReserva.PENDENTE);

        assertThatThrownBy(() -> service.revogar("r1")).isInstanceOf(ConflitoException.class);
    }

    @Test
    void receptorNaoRevoga() {
        existente("r1", RECEPTOR, SituacaoReserva.CONFIRMADA);

        assertThatThrownBy(() -> service.revogar("r1")).isInstanceOf(AcessoNegadoException.class);
    }

    @Test
    void receptorCancelaPedidoPendenteSemMexerNaDoacao() {
        existente("r1", RECEPTOR, SituacaoReserva.PENDENTE);

        var resposta = service.cancelar("r1");

        assertThat(resposta.situacao()).isEqualTo(SituacaoReserva.CANCELADA);
        verify(doacoes, never()).save(any());
        verify(notificacoes).avisarSobreDoacao(eq(DOADOR), any(), eq("Maria não quer mais “%s”"), any(), eq("/doacoes/d1"));
    }

    @Test
    void receptorCancelaPedidoConfirmadoEADoacaoVoltaAFicarDisponivel() {
        existente("r1", RECEPTOR, SituacaoReserva.CONFIRMADA);
        doacao.reservar("r1", RECEPTOR, AGORA);

        var resposta = service.cancelar("r1");

        assertThat(resposta.situacao()).isEqualTo(SituacaoReserva.CANCELADA);
        assertThat(doacao.getSituacao()).isEqualTo(SituacaoDoacao.DISPONIVEL);
        verify(doacoes).save(doacao);
        verify(notificacoes).avisarSobreDoacao(eq(DOADOR), any(), eq("Maria desistiu de “%s”"), any(), eq("/doacoes/d1"));
    }

    @Test
    void soOReceptorCancela() {
        entrarComo(DOADOR);
        existente("r1", RECEPTOR, SituacaoReserva.PENDENTE);

        assertThatThrownBy(() -> service.cancelar("r1")).isInstanceOf(AcessoNegadoException.class);
    }

    @Test
    void naoCancelaPedidoJaEncerradoOuEntregue() {
        existente("r1", RECEPTOR, SituacaoReserva.ENTREGUE);

        assertThatThrownBy(() -> service.cancelar("r1")).isInstanceOf(ConflitoException.class);
    }

    @Test
    void receptorConfirmaORecebimentoEACicloTermina() {
        Reserva confirmada = existente("r1", RECEPTOR, SituacaoReserva.CONFIRMADA);
        doacao.reservar("r1", RECEPTOR, AGORA);

        var resposta = service.receber("r1");

        assertThat(resposta.situacao()).isEqualTo(SituacaoReserva.ENTREGUE);
        assertThat(confirmada.getEntregueEm()).isEqualTo(AGORA);
        assertThat(doacao.getSituacao()).isEqualTo(SituacaoDoacao.ENTREGUE);
        verify(doacoes).save(doacao);
    }

    @Test
    void naoRecebeAntesDaConfirmacaoDoDoador() {
        existente("r1", RECEPTOR, SituacaoReserva.PENDENTE);

        assertThatThrownBy(() -> service.receber("r1")).isInstanceOf(ConflitoException.class);
        verify(doacoes, never()).save(any());
    }

    @Test
    void doadorNaoAcusaORecebimento() {
        entrarComo(DOADOR);
        existente("r1", RECEPTOR, SituacaoReserva.CONFIRMADA);

        assertThatThrownBy(() -> service.receber("r1")).isInstanceOf(AcessoNegadoException.class);
    }

    @Test
    void confirmarAReservaGeraOCodigoDeEntrega() {
        Reserva reserva = existente("r1", RECEPTOR, SituacaoReserva.PENDENTE);
        when(doacoes.reservarSeDisponivel(eq("d1"), eq("r1"), eq(RECEPTOR), any())).thenReturn(true);
        entrarComo(DOADOR);

        var resposta = service.confirmar("r1");

        assertThat(reserva.getCodigoEntrega()).isEqualTo("482913");
        assertThat(resposta.codigoEntrega()).as("o doador nunca vê o código").isNull();
    }

    @Test
    void soOReceptorVeOCodigoEnquantoAReservaEstaConfirmada() {
        existente("r1", RECEPTOR, SituacaoReserva.CONFIRMADA);

        assertThat(service.buscar("r1").codigoEntrega()).isEqualTo("482913");

        entrarComo(DOADOR);
        assertThat(service.buscar("r1").codigoEntrega()).isNull();
    }

    @Test
    void reservaConfirmadaSemCodigoGanhaUmAoSerAberta() {
        Reserva antiga = new Reserva("d1", RECEPTOR, AGORA);
        ReflectionTestUtils.setField(antiga, "id", "r1");
        antiga.confirmar(AGORA);
        when(reservas.findById("r1")).thenReturn(Optional.of(antiga));

        assertThat(service.buscar("r1").codigoEntrega()).isEqualTo("482913");
        verify(reservas).save(antiga);
    }

    @Test
    void doadorConfirmaAEntregaComOCodigoCerto() {
        Reserva reserva = existente("r1", RECEPTOR, SituacaoReserva.CONFIRMADA);
        doacao.reservar("r1", RECEPTOR, AGORA);
        entrarComo(DOADOR);

        var resposta = service.entregarComCodigo("r1", "482913");

        assertThat(resposta.situacao()).isEqualTo(SituacaoReserva.ENTREGUE);
        assertThat(resposta.confirmacaoEntrega()).isEqualTo(ConfirmacaoEntrega.CODIGO);
        assertThat(reserva.getConfirmacaoEntrega()).isEqualTo(ConfirmacaoEntrega.CODIGO);
        assertThat(doacao.getSituacao()).isEqualTo(SituacaoDoacao.ENTREGUE);
        verify(notificacoes).avisarSobreDoacao(eq(RECEPTOR), eq(doacao), any(), any(), eq("/reservas/r1"));
    }

    @Test
    void codigoErradoNaoEntregaENaoRevelaNada() {
        existente("r1", RECEPTOR, SituacaoReserva.CONFIRMADA);
        entrarComo(DOADOR);

        assertThatThrownBy(() -> service.entregarComCodigo("r1", "000000"))
                .isInstanceOfSatisfying(DadosInvalidosException.class, erro -> assertThat(
                        erro.getCampos().getFirst().mensagem()).isEqualTo(ReservaService.CODIGO_NAO_CONFERE));
        verify(reservas, never()).save(any());
        verify(doacoes, never()).save(any());
    }

    @Test
    void depoisDeCincoErrosOCodigoFicaBloqueadoPorUmTempo() {
        existente("r1", RECEPTOR, SituacaoReserva.CONFIRMADA);
        entrarComo(DOADOR);
        for (int i = 0; i < 5; i++) {
            assertThatThrownBy(() -> service.entregarComCodigo("r1", "111111"))
                    .isInstanceOf(DadosInvalidosException.class);
        }

        assertThatThrownBy(() -> service.entregarComCodigo("r1", "482913"))
                .isInstanceOf(MuitasTentativasException.class);
    }

    @Test
    void receptorNaoUsaOProprioCodigo() {
        existente("r1", RECEPTOR, SituacaoReserva.CONFIRMADA);

        assertThatThrownBy(() -> service.entregarComCodigo("r1", "482913"))
                .isInstanceOf(AcessoNegadoException.class);
    }

    @Test
    void codigoNaoServeParaPedidoPendenteOuJaEntregue() {
        existente("r1", RECEPTOR, SituacaoReserva.PENDENTE);
        existente("r2", OUTRO, SituacaoReserva.ENTREGUE);
        entrarComo(DOADOR);

        assertThatThrownBy(() -> service.entregarComCodigo("r1", "482913")).isInstanceOf(ConflitoException.class);
        assertThatThrownBy(() -> service.entregarComCodigo("r2", "482913"))
                .isInstanceOf(ConflitoException.class).hasMessage("Esta entrega já foi confirmada.");
    }

    @Test
    void pedidoInexistenteDa404() {
        when(reservas.findById("x")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.confirmar("x")).isInstanceOf(RecursoNaoEncontradoException.class);
    }
}
