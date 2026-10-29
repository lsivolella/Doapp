package br.pucminas.doapp.controller;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.pucminas.doapp.dto.AlteracaoSenha;
import br.pucminas.doapp.dto.InstituicaoAtualizacao;
import br.pucminas.doapp.dto.InstituicaoCadastro;
import br.pucminas.doapp.dto.ExclusaoConta;
import br.pucminas.doapp.dto.LoginDados;
import br.pucminas.doapp.dto.LoginResposta;
import br.pucminas.doapp.service.InstituicaoService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api")
public class InstituicaoController {

    private final InstituicaoService service;

    public InstituicaoController(InstituicaoService service) {
        this.service = service;
    }

    @PostMapping("/instituicoes")
    @ResponseStatus(HttpStatus.CREATED)
    public LoginResposta cadastrar(@Valid @RequestBody InstituicaoCadastro dados) {
        return service.cadastrar(dados);
    }

    @PostMapping("/auth/login")
    public LoginResposta login(@Valid @RequestBody LoginDados dados) {
        return service.login(dados);
    }

    @GetMapping("/instituicoes/me")
    public Object atual(Authentication authentication) {
        return br.pucminas.doapp.dto.InstituicaoResposta.de(service.buscarAtual(authentication.getName()));
    }

    @PatchMapping("/instituicoes/me")
    public Object atualizar(Authentication authentication, @Valid @RequestBody InstituicaoAtualizacao dados) {
        return service.atualizar(authentication.getName(), dados);
    }

    @PostMapping("/instituicoes/me/senha")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void alterarSenha(Authentication authentication, @Valid @RequestBody AlteracaoSenha dados) {
        service.alterarSenha(authentication.getName(), dados);
    }

    @DeleteMapping("/instituicoes/me")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(Authentication authentication, @Valid @RequestBody ExclusaoConta dados) {
        if (!"EXCLUIR".equals(dados.confirmacao())) {
            throw new br.pucminas.doapp.exception.AcessoNegadoException("Digite EXCLUIR para confirmar a exclusão.");
        }
        service.excluir(authentication.getName());
    }
}
