package br.pucminas.doapp.controller;

import java.net.URI;
import java.time.Instant;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.pucminas.doapp.dto.ConversaRequisicao;
import br.pucminas.doapp.dto.ConversaResposta;
import br.pucminas.doapp.dto.MensagemRequisicao;
import br.pucminas.doapp.dto.MensagemResposta;
import br.pucminas.doapp.dto.NaoLidasResposta;
import br.pucminas.doapp.service.ConversaService;
import br.pucminas.doapp.service.ConversaService.ConversaIniciada;

/** Bate-papo. Todas as rotas exigem login e só os participantes enxergam a conversa. */
@RestController
@RequestMapping("/api/conversas")
public class ConversaController {

    private final ConversaService service;

    public ConversaController(ConversaService service) {
        this.service = service;
    }

    /** Começa a conversa sobre o item: 201 se for nova, 200 com a que já existia. */
    @PostMapping
    public ResponseEntity<ConversaResposta> iniciar(@RequestBody ConversaRequisicao dados) {
        ConversaIniciada iniciada = service.iniciar(dados);
        if (iniciada.nova()) {
            return ResponseEntity.created(URI.create("/api/conversas/" + iniciada.conversa().id())).body(iniciada.conversa());
        }
        return ResponseEntity.ok(iniciada.conversa());
    }

    @GetMapping
    public List<ConversaResposta> listar() {
        return service.listar();
    }

    @GetMapping("/nao-lidas")
    public NaoLidasResposta naoLidas() {
        return service.naoLidas();
    }

    @GetMapping("/{id}")
    public ConversaResposta buscar(@PathVariable String id) {
        return service.buscar(id);
    }

    /** Mensagens em ordem de envio; com {@code desde} (ISO-8601), só as novas, para a consulta periódica. */
    @GetMapping("/{id}/mensagens")
    public List<MensagemResposta> mensagens(@PathVariable String id,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant desde) {
        return service.mensagens(id, desde);
    }

    @PostMapping("/{id}/mensagens")
    @ResponseStatus(HttpStatus.CREATED)
    public MensagemResposta enviar(@PathVariable String id, @RequestBody MensagemRequisicao dados) {
        return service.enviar(id, dados);
    }

    @PostMapping("/{id}/leitura")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void marcarComoLidas(@PathVariable String id) {
        service.marcarComoLidas(id);
    }
}
