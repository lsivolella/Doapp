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

import br.pucminas.doapp.dto.NotificacaoResposta;
import br.pucminas.doapp.dto.TotalNaoLidas;
import br.pucminas.doapp.service.NotificacaoService;

@RestController
@RequestMapping("/api/notificacoes")
public class NotificacaoController {

    private final NotificacaoService service;

    public NotificacaoController(NotificacaoService service) {
        this.service = service;
    }

    @GetMapping
    public List<NotificacaoResposta> listar(@RequestParam(defaultValue = "50") int limite) {
        return service.listar(Math.clamp(limite, 1, 100));
    }

    @GetMapping("/nao-lidas")
    public TotalNaoLidas contarNaoLidas() {
        return new TotalNaoLidas(service.contarNaoLidas());
    }

    @PostMapping("/{id}/lida")
    public NotificacaoResposta marcarLida(@PathVariable String id) {
        return service.marcarLida(id);
    }

    @PostMapping("/lidas")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void marcarTodasLidas() {
        service.marcarTodasLidas();
    }
}
