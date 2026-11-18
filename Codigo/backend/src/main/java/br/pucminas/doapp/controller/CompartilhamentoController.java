package br.pucminas.doapp.controller;

import java.nio.charset.StandardCharsets;
import java.time.Duration;

import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.pucminas.doapp.service.compartilhamento.CompartilhamentoService;

@RestController
@RequestMapping("/api/compartilhar")
public class CompartilhamentoController {

    private final CompartilhamentoService servico;

    public CompartilhamentoController(CompartilhamentoService servico) {
        this.servico = servico;
    }

    @GetMapping(value = "/doacoes/{id}", produces = MediaType.TEXT_HTML_VALUE)
    public ResponseEntity<String> doacao(@PathVariable String id) {
        return pagina(servico.doacao(id));
    }

    @GetMapping(value = "/pedidos/{id}", produces = MediaType.TEXT_HTML_VALUE)
    public ResponseEntity<String> pedido(@PathVariable String id) {
        return pagina(servico.pedido(id));
    }

    private static ResponseEntity<String> pagina(String html) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.maxAge(Duration.ofMinutes(10)).cachePublic())
                .contentType(new MediaType(MediaType.TEXT_HTML, StandardCharsets.UTF_8))
                .body(html);
    }
}
