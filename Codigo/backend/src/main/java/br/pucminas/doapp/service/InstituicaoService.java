package br.pucminas.doapp.service;

import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import br.pucminas.doapp.dto.AlteracaoSenha;
import br.pucminas.doapp.dto.EnderecoDados;
import br.pucminas.doapp.dto.InstituicaoAtualizacao;
import br.pucminas.doapp.dto.InstituicaoCadastro;
import br.pucminas.doapp.dto.InstituicaoResposta;
import br.pucminas.doapp.dto.LoginDados;
import br.pucminas.doapp.dto.LoginResposta;
import br.pucminas.doapp.exception.NaoAutenticadoException;
import br.pucminas.doapp.exception.RecursoNaoEncontradoException;
import br.pucminas.doapp.model.Endereco;
import br.pucminas.doapp.model.Instituicao;
import br.pucminas.doapp.repository.InstituicaoRepository;

@Service
public class InstituicaoService {

    private final InstituicaoRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final ConcurrentHashMap<String, String> tokens = new ConcurrentHashMap<>();

    public InstituicaoService(InstituicaoRepository repository, PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    public LoginResposta cadastrar(InstituicaoCadastro dados) {
        var codigo = repository.findTopByOrderByCodigoDesc().map(i -> i.getCodigo() + 1).orElse(1L);
        var instituicao = new Instituicao(codigo, dados.tipo(), dados.responsavel(), dados.cnpj(),
                converter(dados.endereco()), passwordEncoder.encode(dados.senha()));
        repository.save(instituicao);
        return entrar(instituicao);
    }

    public LoginResposta login(LoginDados dados) {
        var instituicao = repository.findByCodigo(dados.codigo())
                .orElseThrow(() -> new NaoAutenticadoException("Código ou senha inválidos."));
        if (!passwordEncoder.matches(dados.senha(), instituicao.getSenha())) {
            throw new NaoAutenticadoException("Código ou senha inválidos.");
        }
        return entrar(instituicao);
    }

    public Instituicao buscarAtual(String id) {
        return repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Instituição não encontrada."));
    }

    public InstituicaoResposta atualizar(String id, InstituicaoAtualizacao dados) {
        var instituicao = buscarAtual(id);
        instituicao.atualizar(dados.tipo(), dados.responsavel(), dados.cnpj(), converter(dados.endereco()));
        return InstituicaoResposta.de(repository.save(instituicao));
    }

    public void alterarSenha(String id, AlteracaoSenha dados) {
        var instituicao = buscarAtual(id);
        if (!passwordEncoder.matches(dados.senhaAtual(), instituicao.getSenha())) {
            throw new NaoAutenticadoException("A senha atual está incorreta.");
        }
        instituicao.alterarSenha(passwordEncoder.encode(dados.novaSenha()));
        repository.save(instituicao);
    }

    public void excluir(String id) {
        repository.deleteById(id);
        tokens.entrySet().removeIf(entry -> entry.getValue().equals(id));
    }

    public String idPorToken(String token) {
        return tokens.get(token);
    }

    public void invalidar(String token) {
        tokens.remove(token);
    }

    private LoginResposta entrar(Instituicao instituicao) {
        var token = UUID.randomUUID().toString();
        tokens.put(token, instituicao.getId());
        return new LoginResposta(token, InstituicaoResposta.de(instituicao));
    }

    private Endereco converter(EnderecoDados endereco) {
        return new Endereco(endereco.logradouro(), endereco.numero(), endereco.complemento(), endereco.bairro(),
                endereco.cidade(), endereco.estado(), endereco.cep());
    }
}
