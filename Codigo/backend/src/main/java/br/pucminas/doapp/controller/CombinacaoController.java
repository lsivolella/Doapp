package br.pucminas.doapp.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.pucminas.doapp.dto.CombinacaoResposta;
import br.pucminas.doapp.dto.ReservaResposta;
import br.pucminas.doapp.service.CombinacaoService;

/** Sugestões de doações para o receptor. Todas as rotas exigem login. */
@RestController
@RequestMapping("/api/combinacoes")
public class CombinacaoController {

    private final CombinacaoService service;

    public CombinacaoController(CombinacaoService service) {
        this.service = service;
    }

    /** Sugestões do usuário logado, urgentes primeiro; {@code solicitacaoId} restringe a um pedido dele. */
    @GetMapping
    public List<CombinacaoResposta> listar(@RequestParam(required = false) String solicitacaoId) {
        return service.listar(solicitacaoId);
    }

    /** Aceitar cria o pedido de reserva da doação e o devolve. */
    @PostMapping("/{id}/aceitar")
    public ReservaResposta aceitar(@PathVariable String id) {
        return service.aceitar(id);
    }

    @PostMapping("/{id}/recusar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void recusar(@PathVariable String id) {
        service.recusar(id);
    }
}
