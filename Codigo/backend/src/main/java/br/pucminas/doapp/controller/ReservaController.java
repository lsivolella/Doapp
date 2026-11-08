package br.pucminas.doapp.controller;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.pucminas.doapp.dto.ReservaResposta;
import br.pucminas.doapp.service.ReservaService;

/** Pedidos de reserva das doações. Todas as rotas exigem login. */
@RestController
@RequestMapping("/api")
public class ReservaController {

    private final ReservaService service;

    public ReservaController(ReservaService service) {
        this.service = service;
    }

    /** "Pedir item": o usuário logado pede a doação. */
    @PostMapping("/doacoes/{doacaoId}/reservas")
    public ResponseEntity<ReservaResposta> pedir(@PathVariable String doacaoId) {
        ReservaResposta criada = service.pedir(doacaoId);
        return ResponseEntity.created(URI.create("/api/reservas/" + criada.id())).body(criada);
    }

    /** Pedidos de uma doação; só o doador pode ver. */
    @GetMapping("/doacoes/{doacaoId}/reservas")
    public List<ReservaResposta> listarDaDoacao(@PathVariable String doacaoId) {
        return service.listarDaDoacao(doacaoId);
    }

    /** Pedidos feitos pelo usuário logado. */
    @GetMapping("/reservas/minhas")
    public List<ReservaResposta> listarMinhas() {
        return service.listarMinhas();
    }

    @GetMapping("/reservas/{id}")
    public ReservaResposta buscar(@PathVariable String id) {
        return service.buscar(id);
    }

    @PostMapping("/reservas/{id}/confirmar")
    public ReservaResposta confirmar(@PathVariable String id) {
        return service.confirmar(id);
    }

    @PostMapping("/reservas/{id}/revogar")
    public ReservaResposta revogar(@PathVariable String id) {
        return service.revogar(id);
    }

    @PostMapping("/reservas/{id}/cancelar")
    public ReservaResposta cancelar(@PathVariable String id) {
        return service.cancelar(id);
    }

    @PostMapping("/reservas/{id}/receber")
    public ReservaResposta receber(@PathVariable String id) {
        return service.receber(id);
    }
}
