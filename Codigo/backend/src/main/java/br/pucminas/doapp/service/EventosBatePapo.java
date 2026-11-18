package br.pucminas.doapp.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.MessagingException;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import br.pucminas.doapp.config.WebSocketConfig;
import br.pucminas.doapp.dto.EventoBatePapo;

@Service
public class EventosBatePapo {

    private static final Logger log = LoggerFactory.getLogger(EventosBatePapo.class);

    private final SimpMessagingTemplate mensageiro;

    public EventosBatePapo(SimpMessagingTemplate mensageiro) {
        this.mensageiro = mensageiro;
    }

    public void enviar(String usuarioId, EventoBatePapo evento) {
        try {
            mensageiro.convertAndSendToUser(usuarioId, WebSocketConfig.FILA_BATE_PAPO, evento);
        } catch (MessagingException ex) {
            log.warn("Evento do bate-papo não enviado em tempo real: {}", ex.getMessage());
        }
    }
}
