package br.pucminas.doapp.service;

import static br.pucminas.doapp.service.DoacaoFixtures.AGORA;
import static br.pucminas.doapp.service.DoacaoFixtures.RELOGIO;
import static br.pucminas.doapp.service.DoacaoFixtures.rascunho;
import static br.pucminas.doapp.service.DoacaoFixtures.rascunhoCompleto;
import static br.pucminas.doapp.service.SolicitacaoFixtures.solicitacao;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.util.ReflectionTestUtils;

import br.pucminas.doapp.exception.RecursoNaoEncontradoException;
import br.pucminas.doapp.model.Notificacao;
import br.pucminas.doapp.model.TipoNotificacao;
import br.pucminas.doapp.repository.NotificacaoRepository;
import br.pucminas.doapp.service.push.AvisoPush;
import br.pucminas.doapp.service.push.EnvioPush;

@ExtendWith(MockitoExtension.class)
class NotificacaoServiceTest {

    private static final String USUARIO = "u1";

    @Mock
    private NotificacaoRepository repository;

    @Mock
    private ControleAcessoService acesso;

    @Mock
    private EnvioPush push;

    private NotificacaoService service;

    @BeforeEach
    void criarServico() {
        service = new NotificacaoService(repository, acesso, RELOGIO, push);
        lenient().when(acesso.idUsuarioAtual()).thenReturn(USUARIO);
        lenient().when(repository.save(any())).thenAnswer(chamada -> chamada.getArgument(0));
    }

    private static Notificacao notificacao(String id, boolean lida) {
        var notificacao = new Notificacao(USUARIO, TipoNotificacao.STATUS, "Título", "Mensagem", "/doacoes/d1", null,
                AGORA);
        ReflectionTestUtils.setField(notificacao, "id", id);
        if (lida) {
            notificacao.marcarLida();
        }
        return notificacao;
    }

    @Test
    void notificarGravaUmAvisoNaoLidoComADataAtual() {
        service.notificar(USUARIO, TipoNotificacao.STATUS, "Seu pedido foi confirmado", "Combine a entrega.",
                "/reservas/r1", null);

        var gravada = ArgumentCaptor.forClass(Notificacao.class);
        verify(repository).save(gravada.capture());
        assertThat(gravada.getValue().getUsuarioId()).isEqualTo(USUARIO);
        assertThat(gravada.getValue().getLink()).isEqualTo("/reservas/r1");
        assertThat(gravada.getValue().getDataHora()).isEqualTo(AGORA);
        assertThat(gravada.getValue().isLida()).isFalse();
    }

    @Test
    void notificarTambemAvisaNoCelular() {
        service.notificar(USUARIO, TipoNotificacao.STATUS, "Seu pedido foi confirmado", "Combine a entrega.",
                "/reservas/r1", null);

        verify(push).enviar(USUARIO, new AvisoPush("Seu pedido foi confirmado", "Combine a entrega.", "/reservas/r1",
                "/reservas/r1"));
    }

    @Test
    void falhaDoBancoAoNotificarNaoInterrompeAAcao() {
        when(repository.save(any())).thenThrow(new DataAccessResourceFailureException("fora do ar"));

        assertThatCode(() -> service.notificar(USUARIO, TipoNotificacao.STATUS, "x", "y", "/", null))
                .doesNotThrowAnyException();
    }

    @Test
    void avisoSobreDoacaoLevaOTituloEAPrimeiraFoto() {
        service.avisarSobreDoacao(USUARIO, rascunhoCompleto("d1", "doador"), "Alguém pediu “%s”", "Responda logo.",
                "/doacoes/d1");

        var gravada = ArgumentCaptor.forClass(Notificacao.class);
        verify(repository).save(gravada.capture());
        assertThat(gravada.getValue().getTitulo()).isEqualTo("Alguém pediu “Cachecol vermelho”");
        assertThat(gravada.getValue().getMensagem()).isEqualTo("Responda logo.");
        assertThat(gravada.getValue().getFotoUrl()).startsWith("/api/fotos/d1/");
        assertThat(gravada.getValue().getTipo()).isEqualTo(TipoNotificacao.STATUS);
    }

    @Test
    void doacaoSemFotoGeraAvisoSemMiniatura() {
        service.avisarSobreDoacao(USUARIO, rascunho("d1", "doador"), "Aviso sobre “%s”", "Texto.", "/doacoes/d1");

        var gravada = ArgumentCaptor.forClass(Notificacao.class);
        verify(repository).save(gravada.capture());
        assertThat(gravada.getValue().getFotoUrl()).isNull();
    }

    @Test
    void umaSugestaoAvisaQuemPediuComONomeDaDoacao() {
        service.avisarCombinacoes(solicitacao("s1", "receptor"), List.of(rascunhoCompleto("d1", "doador")));

        var gravada = ArgumentCaptor.forClass(Notificacao.class);
        verify(repository).save(gravada.capture());
        assertThat(gravada.getValue().getUsuarioId()).isEqualTo("receptor");
        assertThat(gravada.getValue().getTipo()).isEqualTo(TipoNotificacao.COMBINACAO);
        assertThat(gravada.getValue().getTitulo()).isEqualTo("Uma doação combina com seu pedido");
        assertThat(gravada.getValue().getMensagem())
                .isEqualTo("“Cachecol vermelho” combina com “Roupas de frio para crianças”.");
        assertThat(gravada.getValue().getLink()).isEqualTo("/pedidos/s1");
        assertThat(gravada.getValue().getFotoUrl()).startsWith("/api/fotos/d1/");
    }

    @Test
    void variasSugestoesViramUmAvisoSo() {
        service.avisarCombinacoes(solicitacao("s1", "receptor"),
                List.of(rascunhoCompleto("d1", "doador"), rascunhoCompleto("d2", "doador")));

        var gravada = ArgumentCaptor.forClass(Notificacao.class);
        verify(repository).save(gravada.capture());
        assertThat(gravada.getValue().getTitulo()).isEqualTo("2 doações combinam com seu pedido");
        assertThat(gravada.getValue().getMensagem()).isEqualTo("Veja as sugestões para “Roupas de frio para crianças”.");
    }

    @Test
    void semSugestaoNovaNaoAvisa() {
        service.avisarCombinacoes(solicitacao("s1", "receptor"), List.of());

        verify(repository, never()).save(any());
    }

    @Test
    void listaAsNotificacoesDoUsuarioLogado() {
        when(repository.findByUsuarioIdOrderByDataHoraDesc(USUARIO, PageRequest.of(0, 20)))
                .thenReturn(List.of(notificacao("n1", false)));

        assertThat(service.listar(20)).extracting("id").containsExactly("n1");
    }

    @Test
    void contaAsNaoLidas() {
        when(repository.countByUsuarioIdAndLidaFalse(USUARIO)).thenReturn(3L);

        assertThat(service.contarNaoLidas()).isEqualTo(3);
    }

    @Test
    void marcaComoLida() {
        when(repository.findByIdAndUsuarioId("n1", USUARIO)).thenReturn(Optional.of(notificacao("n1", false)));

        assertThat(service.marcarLida("n1").lida()).isTrue();
    }

    @Test
    void naoGravaDeNovoQuemJaFoiLida() {
        when(repository.findByIdAndUsuarioId("n1", USUARIO)).thenReturn(Optional.of(notificacao("n1", true)));

        service.marcarLida("n1");

        verify(repository, never()).save(any());
    }

    @Test
    void notificacaoDeOutraPessoaNaoExiste() {
        when(repository.findByIdAndUsuarioId("n9", USUARIO)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.marcarLida("n9")).isInstanceOf(RecursoNaoEncontradoException.class);
    }

    @Test
    void marcaTodasComoLidas() {
        var naoLidas = List.of(notificacao("n1", false), notificacao("n2", false));
        when(repository.findByUsuarioIdAndLidaFalse(USUARIO)).thenReturn(naoLidas);

        service.marcarTodasLidas();

        assertThat(naoLidas).allMatch(Notificacao::isLida);
        verify(repository).saveAll(naoLidas);
    }
}
