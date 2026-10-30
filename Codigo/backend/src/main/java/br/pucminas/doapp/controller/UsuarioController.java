package br.pucminas.doapp.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.pucminas.doapp.dto.AlteracaoSenha;
import br.pucminas.doapp.dto.ContaAtualizacao;
import br.pucminas.doapp.dto.ExclusaoConta;
import br.pucminas.doapp.dto.UsuarioResposta;
import br.pucminas.doapp.service.ContaService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/usuarios/eu")
public class UsuarioController {

    private final ContaService contas;

    public UsuarioController(ContaService contas) {
        this.contas = contas;
    }

    @PutMapping
    public UsuarioResposta atualizar(@Valid @RequestBody ContaAtualizacao dados) {
        return contas.atualizar(dados);
    }

    @PutMapping("/senha")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void alterarSenha(@Valid @RequestBody AlteracaoSenha dados) {
        contas.alterarSenha(dados);
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@Valid @RequestBody ExclusaoConta dados) {
        contas.excluir(dados.confirmacao());
    }
}
