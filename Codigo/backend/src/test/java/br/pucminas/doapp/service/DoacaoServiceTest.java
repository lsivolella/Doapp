package br.pucminas.doapp.service;

import static br.pucminas.doapp.service.DoacaoFixtures.AGORA;
import static br.pucminas.doapp.service.DoacaoFixtures.PROPRIEDADES;
import static br.pucminas.doapp.service.DoacaoFixtures.RELOGIO;
import static br.pucminas.doapp.service.DoacaoFixtures.ROUPAS;
import static br.pucminas.doapp.service.DoacaoFixtures.foto;
import static br.pucminas.doapp.service.DoacaoFixtures.rascunho;
import static br.pucminas.doapp.service.DoacaoFixtures.rascunhoCompleto;
import static br.pucminas.doapp.service.DoacaoFixtures.requisicao;
import static br.pucminas.doapp.service.DoacaoFixtures.vazia;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.tuple;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Duration;
import java.util.EnumSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageRequest;
import org.springframework.mock.web.MockMultipartFile;

import br.pucminas.doapp.dto.DoacaoRascunhoRequisicao;
import br.pucminas.doapp.dto.DoacaoResposta;
import br.pucminas.doapp.exception.AcessoNegadoException;
import br.pucminas.doapp.exception.ConflitoException;
import br.pucminas.doapp.exception.DadosInvalidosException;
import br.pucminas.doapp.exception.RecursoNaoEncontradoException;
import br.pucminas.doapp.model.Condicao;
import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.FormaEntrega;
import br.pucminas.doapp.model.Localizacao;
import br.pucminas.doapp.model.SituacaoDoacao;
import br.pucminas.doapp.model.Reserva;
import br.pucminas.doapp.model.SituacaoReserva;
import br.pucminas.doapp.repository.DoacaoRepository;
import br.pucminas.doapp.repository.ReservaRepository;
import br.pucminas.doapp.repository.UsuarioRepository;
import br.pucminas.doapp.model.LocalizacaoConta;
import br.pucminas.doapp.model.TipoConta;
import org.springframework.test.util.ReflectionTestUtils;
import br.pucminas.doapp.model.VerificacaoCnpj;
import br.pucminas.doapp.model.TipoInstituicao;
import br.pucminas.doapp.model.InstituicaoDados;
import br.pucminas.doapp.model.Usuario;
import br.pucminas.doapp.service.fotos.ArmazenamentoFotos;

@ExtendWith(MockitoExtension.class)
class DoacaoServiceTest {

    private static final String DONO = "usuario-1";

    @Mock
    private DoacaoRepository repository;

    @Mock
    private ReservaRepository reservas;

    @Mock
    private GeradorCombinacoes combinacoes;

    @Mock
    private CategoriaService categorias;

    @Mock
    private ArmazenamentoFotos armazenamento;

    @Mock
    private ControleAcessoService acesso;

    @Mock
    private UsuarioRepository usuarios;

    @Mock
    private NotificacaoService notificacoes;

    private DoacaoService service;

    @BeforeEach
    void criarServico() {
        var regras = new RegrasDoacao(PROPRIEDADES, categorias, RELOGIO);
        service = new DoacaoService(repository, reservas, combinacoes, regras, categorias, armazenamento, acesso, PROPRIEDADES, RELOGIO, usuarios, notificacoes);
        lenient().when(acesso.idUsuarioAtual()).thenReturn(DONO);
        lenient().when(categorias.procurar(any())).thenReturn(Optional.empty());
        lenient().when(categorias.procurar(ROUPAS.getId())).thenReturn(Optional.of(ROUPAS));
        lenient().when(repository.save(any())).thenAnswer(chamada -> chamada.getArgument(0));
    }

    @Test
    void criaRascunhoDoUsuarioLogado() {
        when(repository.findFirstByDoadorIdAndSituacao(DONO, SituacaoDoacao.RASCUNHO)).thenReturn(Optional.empty());

        var criada = service.criarRascunho(requisicao("Cachecol", ROUPAS.getId(), List.of("Inverno")));

        assertThat(criada.situacao()).isEqualTo(SituacaoDoacao.RASCUNHO);
        assertThat(criada.titulo()).isEqualTo("Cachecol");
        assertThat(criada.categoria().nome()).isEqualTo("Roupas");
        assertThat(criada.tags()).containsExactly("inverno");
        assertThat(criada.dataCadastro()).isEqualTo(AGORA);
    }

    @Test
    void naoCriaSegundoRascunho() {
        when(repository.findFirstByDoadorIdAndSituacao(DONO, SituacaoDoacao.RASCUNHO))
                .thenReturn(Optional.of(rascunho("d1", DONO)));

        assertThatThrownBy(() -> service.criarRascunho(vazia())).isInstanceOf(ConflitoException.class);
        verify(repository, never()).save(any());
    }

    @Test
    void buscaORascunhoDoUsuario() {
        when(repository.findFirstByDoadorIdAndSituacao(DONO, SituacaoDoacao.RASCUNHO))
                .thenReturn(Optional.of(rascunho("d1", DONO)));

        assertThat(service.buscarRascunho()).get().extracting("id").isEqualTo("d1");
    }

    @Test
    void atualizaRascunho() {
        when(repository.findById("d1")).thenReturn(Optional.of(rascunho("d1", DONO)));

        var atualizada = service.atualizar("d1", requisicao("Casaco", null, null));

        assertThat(atualizada.titulo()).isEqualTo("Casaco");
    }

    @Test
    void soODonoAlteraORascunho() {
        when(repository.findById("d1")).thenReturn(Optional.of(rascunho("d1", "outra-pessoa")));
        doThrow(new AcessoNegadoException("Só quem criou este item pode alterá-lo."))
                .when(acesso).garantirDono("outra-pessoa");

        assertThatThrownBy(() -> service.atualizar("d1", vazia())).isInstanceOf(AcessoNegadoException.class);
        verify(repository, never()).save(any());
    }

    @Test
    void doacaoPublicadaNaoEhPublicadaDeNovo() {
        when(repository.findById("d1")).thenReturn(Optional.of(publicada("d1")));

        assertThatThrownBy(() -> service.publicar("d1")).isInstanceOf(ConflitoException.class);
    }

    @Test
    void editaDoacaoDisponivelComAsRegrasDaPublicacao() {
        when(repository.findById("d1")).thenReturn(Optional.of(publicada("d1")));
        when(reservas.countByDoacaoIdAndSituacao("d1", SituacaoReserva.PENDENTE)).thenReturn(2L);
        var dados = new DoacaoRascunhoRequisicao("Cachecol azul", "De lã", List.of("f1"), ROUPAS.getId(), List.of(),
                Condicao.NOVO, Set.of(FormaEntrega.POSSO_ENTREGAR), null, null, new Localizacao("Savassi", "Belo Horizonte"));

        var editada = service.atualizar("d1", dados);

        assertThat(editada.titulo()).isEqualTo("Cachecol azul");
        assertThat(editada.situacao()).isEqualTo(SituacaoDoacao.DISPONIVEL);
        assertThat(editada.totalPedidos()).isEqualTo(2);
    }

    @Test
    void naoSalvaEdicaoQueDeixaADoacaoIncompleta() {
        when(repository.findById("d1")).thenReturn(Optional.of(publicada("d1")));

        assertThatThrownBy(() -> service.atualizar("d1", vazia())).isInstanceOf(DadosInvalidosException.class);
        verify(repository, never()).save(any());
    }

    @Test
    void naoEditaDoacaoReservadaOuEncerrada() {
        Doacao reservada = publicada("d1");
        reservada.reservar("r1", "outra-pessoa", AGORA);
        when(repository.findById("d1")).thenReturn(Optional.of(reservada));

        assertThatThrownBy(() -> service.atualizar("d1", vazia())).isInstanceOf(ConflitoException.class);
        assertThatThrownBy(() -> service.removerFoto("d1", "f1")).isInstanceOf(ConflitoException.class);
    }

    @Test
    void doacaoDisponivelNaoFicaSemFoto() {
        when(repository.findById("d1")).thenReturn(Optional.of(publicada("d1")));

        assertThatThrownBy(() -> service.removerFoto("d1", "f1")).isInstanceOf(DadosInvalidosException.class);
        verify(armazenamento, never()).remover(any(), any());
    }

    @Test
    void cancelaDoacaoDisponivelEEncerraOsPedidosPendentes() {
        Doacao doacao = publicada("d1");
        var pendente = new Reserva("d1", "receptor-1", AGORA);
        when(repository.findById("d1")).thenReturn(Optional.of(doacao));
        when(reservas.findByDoacaoIdAndSituacaoInOrderByCriadaEmAsc("d1", EnumSet.of(SituacaoReserva.PENDENTE)))
                .thenReturn(List.of(pendente));

        var cancelada = service.cancelar("d1");

        assertThat(cancelada.situacao()).isEqualTo(SituacaoDoacao.CANCELADA);
        assertThat(pendente.getSituacao()).isEqualTo(SituacaoReserva.ENCERRADA);
        verify(reservas).saveAll(List.of(pendente));
        verify(notificacoes).avisarSobreDoacao(eq("receptor-1"), eq(doacao), any(), any(), any());
    }

    @Test
    void naoCancelaDoacaoReservada() {
        Doacao reservada = publicada("d1");
        reservada.reservar("r1", "outra-pessoa", AGORA);
        when(repository.findById("d1")).thenReturn(Optional.of(reservada));

        assertThatThrownBy(() -> service.cancelar("d1")).isInstanceOf(ConflitoException.class);
        verify(repository, never()).save(any());
    }

    @Test
    void soODonoCancela() {
        when(repository.findById("d1")).thenReturn(Optional.of(rascunhoCompleto("d1", "outra-pessoa")));
        doThrow(new AcessoNegadoException("Só quem criou este item pode alterá-lo."))
                .when(acesso).garantirDono("outra-pessoa");

        assertThatThrownBy(() -> service.cancelar("d1")).isInstanceOf(AcessoNegadoException.class);
    }

    @Test
    void excluiDoacaoDisponivelSemApagarEEncerraOsPedidosPendentes() {
        Doacao doacao = publicada("d1");
        var pendente = new Reserva("d1", "receptor-1", AGORA);
        when(repository.findById("d1")).thenReturn(Optional.of(doacao));
        when(reservas.findByDoacaoIdAndSituacaoInOrderByCriadaEmAsc("d1", EnumSet.of(SituacaoReserva.PENDENTE)))
                .thenReturn(List.of(pendente));

        var excluida = service.excluir("d1");

        assertThat(excluida.deletadoEm()).isEqualTo(AGORA);
        assertThat(excluida.situacao()).isEqualTo(SituacaoDoacao.DISPONIVEL);
        assertThat(pendente.getSituacao()).isEqualTo(SituacaoReserva.ENCERRADA);
        verify(repository, never()).delete(any());
        verify(notificacoes).avisarSobreDoacao(eq("receptor-1"), eq(doacao), any(), any(), any());
    }

    @Test
    void naoExcluiDoacaoReservada() {
        Doacao reservada = publicada("d1");
        reservada.reservar("r1", "outra-pessoa", AGORA);
        when(repository.findById("d1")).thenReturn(Optional.of(reservada));

        assertThatThrownBy(() -> service.excluir("d1")).isInstanceOf(ConflitoException.class);
        verify(repository, never()).save(any());
    }

    @Test
    void soODonoExclui() {
        when(repository.findById("d1")).thenReturn(Optional.of(publicada("d1")));
        doThrow(new AcessoNegadoException("Só quem criou este item pode alterá-lo."))
                .when(acesso).garantirDono(DONO);

        assertThatThrownBy(() -> service.excluir("d1")).isInstanceOf(AcessoNegadoException.class);
        verify(repository, never()).save(any());
    }

    @Test
    void reativaDoacaoExcluidaMantendoFotosEGerandoSugestoes() {
        Doacao doacao = publicada("d1");
        doacao.excluir(AGORA);
        when(repository.findById("d1")).thenReturn(Optional.of(doacao));

        var reativada = service.reativar("d1");

        assertThat(reativada.deletadoEm()).isNull();
        assertThat(reativada.fotos()).isNotEmpty();
        verify(combinacoes).paraDoacao(doacao);
    }

    @Test
    void doacaoExcluidaSomeParaQuemNaoEDono() {
        Doacao doacao = publicada("d1");
        doacao.excluir(AGORA);
        when(repository.findById("d1")).thenReturn(Optional.of(doacao));
        when(acesso.ehDono(DONO)).thenReturn(false);

        assertThatThrownBy(() -> service.buscar("d1")).isInstanceOf(RecursoNaoEncontradoException.class);
    }

    @Test
    void naoEditaDoacaoExcluida() {
        Doacao doacao = publicada("d1");
        doacao.excluir(AGORA);
        when(repository.findById("d1")).thenReturn(Optional.of(doacao));

        assertThatThrownBy(() -> service.atualizar("d1", requisicao("Casaco", null, null)))
                .isInstanceOf(ConflitoException.class);
    }

    @Test
    void listaTodasAsDoacoesDoUsuarioComOsPedidosDasDisponiveis() {
        when(repository.findByDoadorIdAndSituacaoInAndDeletadoEmIsNullOrderByAtualizadaEmDesc(DONO, EnumSet.allOf(SituacaoDoacao.class)))
                .thenReturn(List.of(publicada("d1"), rascunho("d2", DONO)));
        when(reservas.countByDoacaoIdAndSituacao("d1", SituacaoReserva.PENDENTE)).thenReturn(3L);

        var minhas = service.listarMinhas();

        assertThat(minhas).extracting("id").containsExactly("d1", "d2");
        assertThat(minhas).extracting("totalPedidos").containsExactly(3, null);
        assertThat(minhas).allMatch(DoacaoResposta::souDoador);
    }

    @Test
    void doacaoInexistenteDa404() {
        when(repository.findById("x")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.atualizar("x", vazia())).isInstanceOf(RecursoNaoEncontradoException.class);
    }

    @Test
    void descartarApagaRascunhoEFotos() {
        Doacao doacao = rascunho("d1", DONO);
        when(repository.findById("d1")).thenReturn(Optional.of(doacao));

        service.descartarRascunho("d1");

        verify(repository).delete(doacao);
        verify(armazenamento).removerTodas("d1");
    }

    @Test
    void adicionaFoto() {
        var arquivo = new MockMultipartFile("arquivo", "a.jpg", "image/jpeg", new byte[] { 1 });
        Doacao doacao = rascunho("d1", DONO);
        when(repository.findById("d1")).thenReturn(Optional.of(doacao));
        when(armazenamento.salvar("d1", arquivo)).thenReturn(foto("f1"));

        var resposta = service.adicionarFoto("d1", arquivo);

        assertThat(resposta.url()).isEqualTo("/api/fotos/d1/f1.jpg");
        assertThat(doacao.getFotos()).extracting("id").containsExactly("f1");
    }

    @Test
    void naoPassaDoMaximoDeFotos() {
        Doacao doacao = rascunho("d1", DONO);
        for (int i = 0; i < 10; i++) {
            doacao.adicionarFoto(foto("f" + i));
        }
        when(repository.findById("d1")).thenReturn(Optional.of(doacao));

        assertThatThrownBy(() -> service.adicionarFoto("d1", new MockMultipartFile("arquivo", new byte[] { 1 })))
                .isInstanceOf(DadosInvalidosException.class);
        verify(armazenamento, never()).salvar(any(), any());
    }

    @Test
    void fotoGravadaEhApagadaSeORascunhoNaoForSalvo() {
        var arquivo = new MockMultipartFile("arquivo", new byte[] { 1 });
        when(repository.findById("d1")).thenReturn(Optional.of(rascunho("d1", DONO)));
        when(armazenamento.salvar("d1", arquivo)).thenReturn(foto("f1"));
        when(repository.save(any())).thenThrow(new IllegalStateException("banco fora do ar"));

        assertThatThrownBy(() -> service.adicionarFoto("d1", arquivo)).isInstanceOf(IllegalStateException.class);
        verify(armazenamento).remover("d1", "f1.jpg");
    }

    @Test
    void removeFoto() {
        Doacao doacao = rascunho("d1", DONO);
        doacao.adicionarFoto(foto("f1"));
        when(repository.findById("d1")).thenReturn(Optional.of(doacao));

        service.removerFoto("d1", "f1");

        assertThat(doacao.getFotos()).isEmpty();
        verify(armazenamento).remover("d1", "f1.jpg");
    }

    @Test
    void removerFotoInexistenteDa404() {
        when(repository.findById("d1")).thenReturn(Optional.of(rascunho("d1", DONO)));

        assertThatThrownBy(() -> service.removerFoto("d1", "x")).isInstanceOf(RecursoNaoEncontradoException.class);
        verify(armazenamento, never()).remover(any(), any());
    }

    @Test
    void publicarGeraAsCombinacoesDaDoacao() {
        Doacao rascunho = rascunhoCompleto("d1", DONO);
        when(repository.findById("d1")).thenReturn(Optional.of(rascunho));

        service.publicar("d1");

        verify(combinacoes).paraDoacao(rascunho);
    }

    @Test
    void publicaComPrazoDeTrintaDias() {
        when(repository.findById("d1")).thenReturn(Optional.of(rascunhoCompleto("d1", DONO)));

        var publicada = service.publicar("d1");

        assertThat(publicada.situacao()).isEqualTo(SituacaoDoacao.DISPONIVEL);
        assertThat(publicada.publicadaEm()).isEqualTo(AGORA);
        assertThat(publicada.expiraEm()).isEqualTo(AGORA.plus(Duration.ofDays(30)));
    }

    @Test
    void naoPublicaRascunhoIncompleto() {
        when(repository.findById("d1")).thenReturn(Optional.of(rascunho("d1", DONO)));

        assertThatThrownBy(() -> service.publicar("d1")).isInstanceOf(DadosInvalidosException.class);
        verify(repository, never()).save(any());
    }

    @Test
    void doacaoPublicadaEhVistaPorQualquerUm() {
        Doacao publicada = rascunhoCompleto("d1", "outra-pessoa");
        publicada.publicar(AGORA, Duration.ofDays(30));
        when(repository.findById("d1")).thenReturn(Optional.of(publicada));

        assertThat(service.buscar("d1").id()).isEqualTo("d1");
        verify(acesso, never()).ehDono(any());
    }

    @Test
    void detalheMostraSoOPrimeiroNomeDeQuemDoa() {
        when(repository.findById("d1")).thenReturn(Optional.of(publicada("d1")));
        when(usuarios.findById(DONO)).thenReturn(Optional.of(new Usuario(TipoConta.PESSOA_FISICA, "Maria Souza Lima",
                "maria@email.com", "31999990000", new LocalizacaoConta("Savassi", "Belo Horizonte", "MG"), "hash", AGORA)));

        assertThat(service.buscar("d1").doadorNome()).isEqualTo("Maria");
    }

    @Test
    void rascunhoDeOutraPessoaNaoExisteParaQuemBusca() {
        when(repository.findById("d1")).thenReturn(Optional.of(rascunho("d1", "outra-pessoa")));
        when(acesso.ehDono("outra-pessoa")).thenReturn(false);

        assertThatThrownBy(() -> service.buscar("d1")).isInstanceOf(RecursoNaoEncontradoException.class);
    }

    @Test
    void doadorVeQuantosPedidosPendentesTem() {
        Doacao publicada = publicada("d1");
        when(repository.findById("d1")).thenReturn(Optional.of(publicada));
        when(acesso.idUsuarioOuVisitante()).thenReturn(Optional.of(DONO));
        when(reservas.countByDoacaoIdAndSituacao("d1", SituacaoReserva.PENDENTE)).thenReturn(3L);

        var resposta = service.buscar("d1");

        assertThat(resposta.souDoador()).isTrue();
        assertThat(resposta.totalPedidos()).isEqualTo(3);
        assertThat(resposta.minhaReserva()).isNull();
    }

    @Test
    void receptorVeOProprioPedido() {
        Doacao publicada = publicada("d1");
        var pedido = new Reserva("d1", "receptor-1", AGORA);
        when(repository.findById("d1")).thenReturn(Optional.of(publicada));
        when(acesso.idUsuarioOuVisitante()).thenReturn(Optional.of("receptor-1"));
        when(reservas.findByDoacaoIdAndReceptorId("d1", "receptor-1")).thenReturn(Optional.of(pedido));

        var resposta = service.buscar("d1");

        assertThat(resposta.souDoador()).isFalse();
        assertThat(resposta.totalPedidos()).isNull();
        assertThat(resposta.minhaReserva().situacao()).isEqualTo(SituacaoReserva.PENDENTE);
    }

    @Test
    void visitanteVeADoacaoSemDadosPessoais() {
        when(repository.findById("d1")).thenReturn(Optional.of(publicada("d1")));
        when(acesso.idUsuarioOuVisitante()).thenReturn(Optional.empty());

        var resposta = service.buscar("d1");

        assertThat(resposta.souDoador()).isFalse();
        assertThat(resposta.minhaReserva()).isNull();
        assertThat(resposta.totalPedidos()).isNull();
        verify(reservas, never()).findByDoacaoIdAndReceptorId(any(), any());
    }

    @Test
    void vitrineListaDisponiveisEReservadas() {
        when(repository.findBySituacaoInAndDeletadoEmIsNullOrderByPublicadaEmDesc(
                Set.of(SituacaoDoacao.DISPONIVEL, SituacaoDoacao.RESERVADA), PageRequest.of(0, 20)))
                .thenReturn(List.of(publicada("d1")));

        assertThat(service.listar(20)).extracting("id").containsExactly("d1");
    }

    @Test
    void detalheMostraOSeloDeInstituicaoVerificada() {
        when(repository.findById("d1")).thenReturn(Optional.of(publicada("d1")));
        when(usuarios.findById(DONO)).thenReturn(Optional.of(instituicao(VerificacaoCnpj.VERIFICADO)));

        var resposta = service.buscar("d1");

        assertThat(resposta.doadorNome()).isEqualTo("Bazar São José");
        assertThat(resposta.doadorVerificado()).isTrue();
    }

    @Test
    void instituicaoComCnpjPendenteNaoMostraOSelo() {
        when(repository.findById("d1")).thenReturn(Optional.of(publicada("d1")));
        when(usuarios.findById(DONO)).thenReturn(Optional.of(instituicao(VerificacaoCnpj.PENDENTE)));

        assertThat(service.buscar("d1").doadorVerificado()).isFalse();
    }

    @Test
    void vitrineMarcaAsDoacoesDeInstituicoesVerificadas() {
        Doacao outra = rascunhoCompleto("d2", "pessoa-2");
        outra.publicar(AGORA, Duration.ofDays(30));
        when(repository.findBySituacaoInAndDeletadoEmIsNullOrderByPublicadaEmDesc(
                Set.of(SituacaoDoacao.DISPONIVEL, SituacaoDoacao.RESERVADA), PageRequest.of(0, 20)))
                .thenReturn(List.of(publicada("d1"), outra));
        when(usuarios.findAllById(any())).thenReturn(List.of(instituicao(VerificacaoCnpj.VERIFICADO)));

        assertThat(service.listar(20)).extracting("id", "doadorVerificado")
                .containsExactly(tuple("d1", true), tuple("d2", false));
    }

    @Test
    void vitrineMarcaAsDoacoesDeQuemEstaOlhando() {
        Doacao outra = rascunhoCompleto("d2", "pessoa-2");
        outra.publicar(AGORA, Duration.ofDays(30));
        when(repository.findBySituacaoInAndDeletadoEmIsNullOrderByPublicadaEmDesc(
                Set.of(SituacaoDoacao.DISPONIVEL, SituacaoDoacao.RESERVADA), PageRequest.of(0, 20)))
                .thenReturn(List.of(publicada("d1"), outra));
        when(acesso.idUsuarioOuVisitante()).thenReturn(Optional.of(DONO));

        assertThat(service.listar(20)).extracting("id", "souDoador")
                .containsExactly(tuple("d1", true), tuple("d2", false));
    }

    private static Usuario instituicao(VerificacaoCnpj verificacao) {
        var dados = new InstituicaoDados(TipoInstituicao.RECEPTORA, "Aparecida", "11222333000181")
                .comVerificacao("BAZAR SAO JOSE", verificacao, AGORA);
        var usuario = new Usuario(TipoConta.INSTITUICAO, "Bazar São José", "bazar@email.com", "3133334444",
                new LocalizacaoConta("Centro", "Belo Horizonte", "MG"), dados, "hash", AGORA);
        ReflectionTestUtils.setField(usuario, "id", DONO);
        return usuario;
    }

    private static Doacao publicada(String id) {
        Doacao doacao = rascunhoCompleto(id, DONO);
        doacao.publicar(AGORA, Duration.ofDays(30));
        return doacao;
    }
}
