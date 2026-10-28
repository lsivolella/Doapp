package br.pucminas.doapp.controller;

import java.net.URI;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.pucminas.doapp.dto.SolicitacaoRequisicao;
import br.pucminas.doapp.dto.SolicitacaoResposta;
import br.pucminas.doapp.service.SolicitacaoService;

@RestController
@RequestMapping("/api/solicitacoes")
public class SolicitacaoController {

    private final SolicitacaoService service;

    public SolicitacaoController(SolicitacaoService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<SolicitacaoResposta> cadastrar(@RequestBody SolicitacaoRequisicao dados) {
        SolicitacaoResposta criada = service.cadastrar(dados);
        return ResponseEntity.created(URI.create("/api/solicitacoes/" + criada.id())).body(criada);
    }

    @GetMapping("/{id}")
    public SolicitacaoResposta buscar(@PathVariable String id) {
        return service.buscar(id);
    }

    @PutMapping("/{id}")
    public SolicitacaoResposta editar(@PathVariable String id, @RequestBody SolicitacaoRequisicao dados) {
        return service.editar(id, dados);
    }

    /** Cancelar é uma ação, não uma exclusão: o pedido continua existindo, só que encerrado. */
    @PostMapping("/{id}/cancelar")
    public SolicitacaoResposta cancelar(@PathVariable String id) {
        return service.cancelar(id);
    }
}
