package br.pucminas.doapp.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import br.pucminas.doapp.dto.InscricaoPushRequisicao;
import br.pucminas.doapp.service.push.EnvioPush;
import br.pucminas.doapp.service.push.InscricoesPush;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/push")
public class PushController {

    public record ChavePush(String chavePublica) {
    }

    private final EnvioPush envio;
    private final InscricoesPush inscricoes;

    public PushController(EnvioPush envio, InscricoesPush inscricoes) {
        this.envio = envio;
        this.inscricoes = inscricoes;
    }

    @GetMapping("/chave")
    public ChavePush chave() {
        return new ChavePush(envio.chavePublica());
    }

    @PostMapping("/inscricoes")
    public ResponseEntity<Void> inscrever(@Valid @RequestBody InscricaoPushRequisicao dados) {
        inscricoes.inscrever(dados);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/inscricoes")
    public ResponseEntity<Void> cancelar(@RequestParam String endpoint) {
        inscricoes.cancelar(endpoint);
        return ResponseEntity.noContent().build();
    }
}
