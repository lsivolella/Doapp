package br.pucminas.doapp.service;

import static br.pucminas.doapp.service.DoacaoFixtures.AGORA;
import static br.pucminas.doapp.service.DoacaoFixtures.RELOGIO;
import static br.pucminas.doapp.service.DoacaoFixtures.rascunhoCompleto;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Duration;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.test.util.ReflectionTestUtils;

import br.pucminas.doapp.dto.ConversaRequisicao;
import br.pucminas.doapp.dto.ConversaResposta.TipoItem;
import br.pucminas.doapp.dto.EventoBatePapo;
import br.pucminas.doapp.dto.MensagemRequisicao;
import br.pucminas.doapp.exception.ConflitoException;
import br.pucminas.doapp.exception.DadosInvalidosException;
import br.pucminas.doapp.exception.RecursoNaoEncontradoException;
import br.pucminas.doapp.model.Conversa;
import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.LocalizacaoConta;
import br.pucminas.doapp.model.Mensagem;
import br.pucminas.doapp.model.Reserva;
import br.pucminas.doapp.model.Solicitacao;
import br.pucminas.doapp.model.TipoConta;
import br.pucminas.doapp.model.Usuario;
import br.pucminas.doapp.repository.ConversaRepository;
import br.pucminas.doapp.repository.DoacaoRepository;
import br.pucminas.doapp.repository.MensagemRepository;
import br.pucminas.doapp.repository.ReservaRepository;
import br.pucminas.doapp.repository.SolicitacaoRepository;
import br.pucminas.doapp.repository.UsuarioRepository;
import br.pucminas.doapp.service.push.AvisoPush;
import br.pucminas.doapp.service.push.EnvioPush;

@ExtendWith(MockitoExtension.class)
class ConversaServiceTest {

    private static final String DOADOR = "doador-1";
    private static final String INTERESSADO = "interessado-1";
    private static final String OUTRO = "outro-1";

    @Mock
    private ConversaRepository conversas;

    @Mock
    private MensagemRepository mensagens;

    @Mock
    private DoacaoRepository doacoes;

    @Mock
    private SolicitacaoRepository solicitacoes;

    @Mock
    private ReservaRepository reservas;

    @Mock
    private UsuarioRepository usuarios;

    @Mock
    private ControleAcessoService acesso;

    @Mock
    private EventosBatePapo eventos;

    @Mock
    private EnvioPush push;

    private ConversaService service;
    private Doacao doacao;

    @BeforeEach
    void criarServico() {
        service = new ConversaService(conversas, mensagens, doacoes, solicitacoes, reservas, usuarios, acesso, RELOGIO, eventos, push);
        doacao = rascunhoCompleto("d1", DOADOR);
        doacao.publicar(AGORA, Duration.ofDays(30));
        lenient().when(doacoes.findById("d1")).thenReturn(Optional.of(doacao));
        lenient().when(conversas.save(any())).thenAnswer(chamada -> comId(chamada.getArgument(0), "c1"));
        lenient().when(mensagens.save(any())).thenAnswer(chamada -> chamada.getArgument(0));
        lenient().when(reservas.findByDoacaoIdAndReceptorId(anyString(), anyString())).thenReturn(Optional.empty());
        lenient().when(usuarios.findById(DOADOR)).thenReturn(Optional.of(usuario(TipoConta.PESSOA_FISICA, "Gabriela Souza")));
        lenient().when(usuarios.findById(INTERESSADO)).thenReturn(Optional.of(usuario(TipoConta.INSTITUICAO, "Bazar da Paróquia")));
        entrarComo(INTERESSADO);
    }

    private void entrarComo(String usuarioId) {
        lenient().when(acesso.idUsuarioAtual()).thenReturn(usuarioId);
    }

    private static Usuario usuario(TipoConta tipo, String nome) {
        return new Usuario(tipo, nome, "a@b.com", "3133334444", new LocalizacaoConta("Savassi", "Belo Horizonte", "MG"),
                "hash", AGORA);
    }

    private static <T> T comId(T documento, String id) {
        if (ReflectionTestUtils.getField(documento, "id") == null) {
            ReflectionTestUtils.setField(documento, "id", id);
        }
        return documento;
    }

    private Conversa conversaExistente() {
        Conversa conversa = comId(Conversa.sobreDoacao("d1", DOADOR, INTERESSADO, AGORA), "c1");
        lenient().when(conversas.findById("c1")).thenReturn(Optional.of(conversa));
        lenient().when(conversas.findByDoacaoIdAndInteressadoId("d1", INTERESSADO)).thenReturn(Optional.of(conversa));
        return conversa;
    }

    @Test
    void interessadoComecaConversaSobreADoacao() {
        var iniciada = service.iniciar(new ConversaRequisicao("d1", null, null));

        assertThat(iniciada.nova()).isTrue();
        assertThat(iniciada.conversa().item().tipo()).isEqualTo(TipoItem.DOACAO);
        assertThat(iniciada.conversa().item().titulo()).isEqualTo("Cachecol vermelho");
        assertThat(iniciada.conversa().outraPessoa()).isEqualTo("Gabriela");
        assertThat(iniciada.conversa().souAutor()).isFalse();
        var gravada = ArgumentCaptor.forClass(Conversa.class);
        verify(conversas).save(gravada.capture());
        assertThat(gravada.getValue().getParticipantes()).containsExactly(DOADOR, INTERESSADO);
    }

    @Test
    void comecarDeNovoDevolveAMesmaConversa() {
        conversaExistente();

        var iniciada = service.iniciar(new ConversaRequisicao("d1", null, null));

        assertThat(iniciada.nova()).isFalse();
        assertThat(iniciada.conversa().id()).isEqualTo("c1");
        verify(conversas, never()).save(any());
    }

    @Test
    void doadorNaoComecaConversaPelaPropriaDoacao() {
        entrarComo(DOADOR);

        assertThatThrownBy(() -> service.iniciar(new ConversaRequisicao("d1", null, null)))
                .isInstanceOf(ConflitoException.class);
    }

    @Test
    void naoComecaConversaNovaSobreDoacaoReservadaParaOutraPessoa() {
        doacao.reservar("r9", OUTRO, AGORA);

        assertThatThrownBy(() -> service.iniciar(new ConversaRequisicao("d1", null, null)))
                .isInstanceOf(ConflitoException.class);
        verify(conversas, never()).save(any());
    }

    @Test
    void quemTemAReservaConversaMesmoComADoacaoReservada() {
        doacao.reservar("r1", INTERESSADO, AGORA);

        assertThat(service.iniciar(new ConversaRequisicao("d1", null, null)).nova()).isTrue();
    }

    @Test
    void exigeExatamenteUmItem() {
        assertThatThrownBy(() -> service.iniciar(new ConversaRequisicao(null, null, null)))
                .isInstanceOf(DadosInvalidosException.class);
        assertThatThrownBy(() -> service.iniciar(new ConversaRequisicao("d1", "s1", null)))
                .isInstanceOf(DadosInvalidosException.class);
    }

    @Test
    void doadorComecaConversaPeloPedidoDeReservaEOPedidoGuardaAConversa() {
        entrarComo(DOADOR);
        var reserva = comId(new Reserva("d1", INTERESSADO, AGORA), "r1");
        when(reservas.findById("r1")).thenReturn(Optional.of(reserva));
        when(reservas.findByDoacaoIdAndReceptorId("d1", INTERESSADO)).thenReturn(Optional.of(reserva));

        var iniciada = service.iniciar(new ConversaRequisicao(null, null, "r1"));

        assertThat(iniciada.conversa().souAutor()).isTrue();
        assertThat(iniciada.conversa().outraPessoa()).isEqualTo("Bazar da Paróquia");
        assertThat(iniciada.conversa().reserva().id()).isEqualTo("r1");
        assertThat(reserva.getConversaId()).isEqualTo("c1");
        verify(reservas).save(reserva);
    }

    @Test
    void pedidoDeReservaCanceladoNaoComecaConversaNovaMasReabreAAntiga() {
        var reserva = comId(new Reserva("d1", INTERESSADO, AGORA), "r1");
        reserva.cancelar(AGORA);
        when(reservas.findById("r1")).thenReturn(Optional.of(reserva));

        assertThatThrownBy(() -> service.iniciar(new ConversaRequisicao(null, null, "r1")))
                .isInstanceOf(ConflitoException.class);

        conversaExistente();
        assertThat(service.iniciar(new ConversaRequisicao(null, null, "r1")).nova()).isFalse();
    }

    @Test
    void quemNaoParticipaDoPedidoDeReservaNaoOEnxerga() {
        entrarComo(OUTRO);
        when(reservas.findById("r1")).thenReturn(Optional.of(comId(new Reserva("d1", INTERESSADO, AGORA), "r1")));

        assertThatThrownBy(() -> service.iniciar(new ConversaRequisicao(null, null, "r1")))
                .isInstanceOf(RecursoNaoEncontradoException.class);
    }

    @Test
    void comecaConversaSobrePedidoAbertoENaoSobreOProprio() {
        Solicitacao solicitacao = SolicitacaoFixtures.solicitacao("s1", DOADOR);
        when(solicitacoes.findById("s1")).thenReturn(Optional.of(solicitacao));

        var iniciada = service.iniciar(new ConversaRequisicao(null, "s1", null));
        assertThat(iniciada.conversa().item().tipo()).isEqualTo(TipoItem.SOLICITACAO);

        entrarComo(DOADOR);
        assertThatThrownBy(() -> service.iniciar(new ConversaRequisicao(null, "s1", null)))
                .isInstanceOf(ConflitoException.class);
    }

    @Test
    void duasAbasAoMesmoTempoFicamComAMesmaConversa() {
        Conversa vencedora = comId(Conversa.sobreDoacao("d1", DOADOR, INTERESSADO, AGORA), "c7");
        when(conversas.findByDoacaoIdAndInteressadoId("d1", INTERESSADO))
                .thenReturn(Optional.empty(), Optional.of(vencedora));
        doThrow(new DuplicateKeyException("item_interessado")).when(conversas).save(any());

        var iniciada = service.iniciar(new ConversaRequisicao("d1", null, null));

        assertThat(iniciada.nova()).isFalse();
        assertThat(iniciada.conversa().id()).isEqualTo("c7");
    }

    @Test
    void enviaMensagemAparadaEAtualizaAUltimaDaConversa() {
        Conversa conversa = conversaExistente();

        var enviada = service.enviar("c1", new MensagemRequisicao("  Oi, ainda está disponível?  "));

        assertThat(enviada.conteudo()).isEqualTo("Oi, ainda está disponível?");
        assertThat(enviada.minha()).isTrue();
        assertThat(conversa.getUltimaMensagem().conteudo()).isEqualTo("Oi, ainda está disponível?");
        assertThat(conversa.getAtualizadaEm()).isEqualTo(AGORA);
        verify(conversas).save(conversa);
    }

    @Test
    void mensagemEnviadaChegaNaHoraParaAOutraPessoa() {
        conversaExistente();

        service.enviar("c1", new MensagemRequisicao("Posso buscar amanhã?"));

        var evento = ArgumentCaptor.forClass(EventoBatePapo.class);
        verify(eventos).enviar(eq(DOADOR), evento.capture());
        assertThat(evento.getValue().tipo()).isEqualTo(EventoBatePapo.Tipo.MENSAGEM);
        assertThat(evento.getValue().conversaId()).isEqualTo("c1");
        assertThat(evento.getValue().mensagem().conteudo()).isEqualTo("Posso buscar amanhã?");
        assertThat(evento.getValue().mensagem().minha()).as("para quem recebe, a mensagem não é dela").isFalse();
    }

    @Test
    void mensagemNovaAvisaNoCelularComONomeEUmResumo() {
        conversaExistente();

        service.enviar("c1", new MensagemRequisicao("a".repeat(200)));

        var aviso = ArgumentCaptor.forClass(AvisoPush.class);
        verify(push).enviar(eq(DOADOR), aviso.capture());
        assertThat(aviso.getValue().titulo()).isEqualTo("Nova mensagem de Bazar da Paróquia");
        assertThat(aviso.getValue().mensagem()).hasSize(ConversaService.RESUMO_PUSH).endsWith("…");
        assertThat(aviso.getValue().link()).isEqualTo("/bate-papo/c1");
        assertThat(aviso.getValue().tag()).isEqualTo("conversa-c1");
    }

    @Test
    void lerAsMensagensAvisaQuemEnviou() {
        conversaExistente();
        when(mensagens.marcarComoLidas("c1", INTERESSADO)).thenReturn(2L);

        service.marcarComoLidas("c1");

        verify(eventos).enviar(DOADOR, EventoBatePapo.leitura("c1"));
    }

    @Test
    void semMensagensNovasNaoHaAvisoDeLeitura() {
        conversaExistente();
        when(mensagens.marcarComoLidas("c1", INTERESSADO)).thenReturn(0L);

        service.marcarComoLidas("c1");

        verify(eventos, never()).enviar(any(), any());
    }

    @Test
    void recusaMensagemVaziaOuLongaDemais() {
        conversaExistente();

        assertThatThrownBy(() -> service.enviar("c1", new MensagemRequisicao("   ")))
                .isInstanceOf(DadosInvalidosException.class);
        assertThatThrownBy(() -> service.enviar("c1", new MensagemRequisicao("a".repeat(ConversaService.TAMANHO_MAXIMO + 1))))
                .isInstanceOf(DadosInvalidosException.class);
        verify(mensagens, never()).save(any());
    }

    @Test
    void quemNaoParticipaNaoVeNemEscreveNaConversa() {
        conversaExistente();
        entrarComo(OUTRO);

        assertThatThrownBy(() -> service.buscar("c1")).isInstanceOf(RecursoNaoEncontradoException.class);
        assertThatThrownBy(() -> service.mensagens("c1", null)).isInstanceOf(RecursoNaoEncontradoException.class);
        assertThatThrownBy(() -> service.enviar("c1", new MensagemRequisicao("Oi")))
                .isInstanceOf(RecursoNaoEncontradoException.class);
        assertThatThrownBy(() -> service.marcarComoLidas("c1")).isInstanceOf(RecursoNaoEncontradoException.class);
    }

    @Test
    void mensagensAoAbrirVemEmOrdemDeEnvio() {
        conversaExistente();
        var primeira = new Mensagem("c1", DOADOR, "Oi", AGORA);
        var segunda = new Mensagem("c1", INTERESSADO, "Olá!", AGORA.plusSeconds(5));
        when(mensagens.findByConversaIdOrderByEnviadaEmDesc(any(), any())).thenReturn(List.of(segunda, primeira));

        var lista = service.mensagens("c1", null);

        assertThat(lista).extracting("conteudo").containsExactly("Oi", "Olá!");
        assertThat(lista).extracting("minha").containsExactly(false, true);
    }

    @Test
    void listaSoConversasComMensagem() {
        Conversa comMensagem = conversaExistente();
        comMensagem.registrar(new Mensagem("c1", DOADOR, "Oi", AGORA));
        Conversa vazia = comId(Conversa.sobreDoacao("d2", DOADOR, INTERESSADO, AGORA), "c2");
        when(conversas.findByParticipantesOrderByAtualizadaEmDesc(INTERESSADO)).thenReturn(List.of(comMensagem, vazia));
        when(mensagens.countByConversaIdAndRemetenteIdNotAndLidaFalse("c1", INTERESSADO)).thenReturn(1L);

        var lista = service.listar();

        assertThat(lista).hasSize(1);
        assertThat(lista.getFirst().naoLidas()).isEqualTo(1);
        assertThat(lista.getFirst().ultimaMensagem().minha()).isFalse();
    }

    @Test
    void contaNaoLidasDeTodasAsConversas() {
        Conversa conversa = conversaExistente();
        when(conversas.findByParticipantesOrderByAtualizadaEmDesc(INTERESSADO)).thenReturn(List.of(conversa));
        when(mensagens.countByConversaIdInAndRemetenteIdNotAndLidaFalse(List.of("c1"), INTERESSADO)).thenReturn(3L);

        assertThat(service.naoLidas().total()).isEqualTo(3);
    }
}
