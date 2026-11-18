package br.pucminas.doapp.service;

import java.time.Clock;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import br.pucminas.doapp.dto.AlteracaoSenha;
import br.pucminas.doapp.dto.ContaAtualizacao;
import br.pucminas.doapp.dto.UsuarioResposta;
import br.pucminas.doapp.exception.DadosInvalidosException;
import br.pucminas.doapp.exception.RecursoNaoEncontradoException;
import br.pucminas.doapp.model.InstituicaoDados;
import br.pucminas.doapp.model.LocalizacaoConta;
import br.pucminas.doapp.model.TipoConta;
import br.pucminas.doapp.model.Usuario;
import br.pucminas.doapp.repository.UsuarioRepository;
import br.pucminas.doapp.service.cnpj.VerificacaoInstituicaoService;

@Service
public class ContaService {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder senhas;
    private final ControleAcessoService acesso;
    private final Clock relogio;
    private final VerificacaoInstituicaoService verificacao;

    public ContaService(UsuarioRepository usuarios, PasswordEncoder senhas, ControleAcessoService acesso, Clock relogio,
            VerificacaoInstituicaoService verificacao) {
        this.usuarios = usuarios;
        this.senhas = senhas;
        this.acesso = acesso;
        this.relogio = relogio;
        this.verificacao = verificacao;
    }

    public UsuarioResposta atualizar(ContaAtualizacao dados) {
        Usuario usuario = atual();
        InstituicaoDados instituicao = null;
        if (usuario.getTipo() == TipoConta.INSTITUICAO) {
            if (dados.tipoInstituicao() == null) {
                throw new DadosInvalidosException("tipoInstituicao", "Informe o tipo de instituição.");
            }
            instituicao = verificacao.montar(dados.tipoInstituicao(), dados.responsavel(), dados.cnpj(),
                    usuario.getInstituicao());
        }
        usuario.atualizar(dados.nome(), dados.telefone(),
                new LocalizacaoConta(dados.bairro(), dados.cidade(), dados.uf()), instituicao);
        return UsuarioResposta.de(usuarios.save(usuario));
    }

    public void alterarSenha(AlteracaoSenha dados) {
        Usuario usuario = atual();
        if (!senhas.matches(dados.senhaAtual(), usuario.getSenhaHash())) {
            throw new DadosInvalidosException("senhaAtual", "A senha atual está incorreta.");
        }
        usuario.redefinirSenha(senhas.encode(dados.novaSenha()), relogio.instant());
        usuarios.save(usuario);
    }

    public void excluir(String confirmacao) {
        if (!"EXCLUIR".equals(confirmacao)) {
            throw new DadosInvalidosException("confirmacao", "Digite EXCLUIR para confirmar a exclusão.");
        }
        Usuario usuario = atual();
        usuario.excluir(relogio.instant());
        usuarios.save(usuario);
    }

    private Usuario atual() {
        return usuarios.findById(acesso.idUsuarioAtual())
                .filter(usuario -> usuario.getDeletadoEm() == null)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Conta não encontrada."));
    }
}
