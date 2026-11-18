package br.pucminas.doapp.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import br.pucminas.doapp.dto.AlteracaoSenha;
import br.pucminas.doapp.dto.ContaAtualizacao;
import br.pucminas.doapp.dto.UsuarioResposta;
import br.pucminas.doapp.exception.DadosInvalidosException;
import br.pucminas.doapp.exception.RecursoNaoEncontradoException;
import br.pucminas.doapp.model.InstituicaoDados;
import br.pucminas.doapp.model.LocalizacaoConta;
import br.pucminas.doapp.model.TipoConta;
import br.pucminas.doapp.model.TipoInstituicao;
import br.pucminas.doapp.model.Usuario;
import br.pucminas.doapp.repository.UsuarioRepository;
import br.pucminas.doapp.service.cnpj.VerificacaoInstituicaoService;

class ContaServiceTest {

    static final Instant AGORA = Instant.parse("2026-11-12T12:00:00Z");

    private final UsuarioRepository usuarios = mock(UsuarioRepository.class);
    private final ControleAcessoService acesso = mock(ControleAcessoService.class);
    private final BCryptPasswordEncoder senhas = new BCryptPasswordEncoder(4);
    private ContaService servico;

    @BeforeEach
    void preparar() {
        Clock relogio = Clock.fixed(AGORA, ZoneOffset.UTC);
        servico = new ContaService(usuarios, senhas, acesso, relogio,
                new VerificacaoInstituicaoService(cnpj -> Optional.empty(), relogio));
        when(acesso.idUsuarioAtual()).thenReturn("u1");
        when(usuarios.save(any())).thenAnswer(chamada -> chamada.getArgument(0));
    }

    private Usuario conta(TipoConta tipo) {
        var instituicao = tipo == TipoConta.INSTITUICAO
                ? new InstituicaoDados(TipoInstituicao.RECEPTORA, "Aparecida", null)
                : null;
        var usuario = new Usuario(tipo, "Maria", "maria@email.com", "31999998888",
                new LocalizacaoConta("Savassi", "Belo Horizonte", "MG"), instituicao, senhas.encode("segredo123"), AGORA);
        ReflectionTestUtils.setField(usuario, "id", "u1");
        when(usuarios.findById("u1")).thenReturn(Optional.of(usuario));
        return usuario;
    }

    private static ContaAtualizacao atualizacao(TipoInstituicao tipoInstituicao, String responsavel) {
        return new ContaAtualizacao(" Maria Souza ", "(31) 98888-7777", " Lourdes ", "Belo Horizonte", " mg ",
                tipoInstituicao, responsavel, null);
    }

    @Test
    void pessoaAtualizaOsDadosSemGuardarInstituicao() {
        conta(TipoConta.PESSOA_FISICA);

        UsuarioResposta resposta = servico.atualizar(atualizacao(TipoInstituicao.AMBAS, "Fulano"));

        assertThat(resposta.nome()).isEqualTo("Maria Souza");
        assertThat(resposta.telefone()).isEqualTo("31988887777");
        assertThat(resposta.localizacao()).isEqualTo(new LocalizacaoConta("Lourdes", "Belo Horizonte", "MG"));
        assertThat(resposta.instituicao()).isNull();
    }

    @Test
    void instituicaoAtualizaOsDadosDaInstituicao() {
        conta(TipoConta.INSTITUICAO);

        UsuarioResposta resposta = servico.atualizar(atualizacao(TipoInstituicao.AMBAS, "José"));

        assertThat(resposta.instituicao()).isEqualTo(new InstituicaoDados(TipoInstituicao.AMBAS, "José", null));
    }

    @Test
    void instituicaoSemTipoNaoAtualiza() {
        conta(TipoConta.INSTITUICAO);

        assertThatThrownBy(() -> servico.atualizar(atualizacao(null, null)))
                .isInstanceOf(DadosInvalidosException.class);
        verify(usuarios, never()).save(any());
    }

    @Test
    void trocaASenhaEEncerraAsOutrasSessoes() {
        Usuario usuario = conta(TipoConta.PESSOA_FISICA);
        int versao = usuario.getVersaoSessao();

        servico.alterarSenha(new AlteracaoSenha("segredo123", "novasenha456"));

        assertThat(senhas.matches("novasenha456", usuario.getSenhaHash())).isTrue();
        assertThat(usuario.getSenhaAlteradaEm()).isEqualTo(AGORA);
        assertThat(usuario.getVersaoSessao()).isEqualTo(versao + 1);
    }

    @Test
    void senhaAtualErradaEhErroDeCampoENaoDeSessao() {
        conta(TipoConta.PESSOA_FISICA);

        assertThatThrownBy(() -> servico.alterarSenha(new AlteracaoSenha("errada123", "novasenha456")))
                .isInstanceOfSatisfying(DadosInvalidosException.class,
                        erro -> assertThat(erro.getCampos().getFirst().campo()).isEqualTo("senhaAtual"));
        verify(usuarios, never()).save(any());
    }

    @Test
    void excluirMarcaAContaComoExcluida() {
        Usuario usuario = conta(TipoConta.PESSOA_FISICA);

        servico.excluir("EXCLUIR");

        assertThat(usuario.getDeletadoEm()).isEqualTo(AGORA);
        verify(usuarios).save(usuario);
    }

    @Test
    void excluirSemConfirmacaoNaoApagaNada() {
        Usuario usuario = conta(TipoConta.PESSOA_FISICA);

        assertThatThrownBy(() -> servico.excluir("excluir"))
                .isInstanceOf(DadosInvalidosException.class);
        assertThat(usuario.getDeletadoEm()).isNull();
        verify(usuarios, never()).save(any());
    }

    @Test
    void contaJaExcluidaNaoEhEncontrada() {
        conta(TipoConta.PESSOA_FISICA).excluir(AGORA);

        assertThatThrownBy(() -> servico.atualizar(atualizacao(null, null)))
                .isInstanceOf(RecursoNaoEncontradoException.class);
    }
}
