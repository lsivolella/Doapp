package br.pucminas.doapp.dto;

import java.time.Instant;

import br.pucminas.doapp.model.Notificacao;
import br.pucminas.doapp.model.TipoNotificacao;

public record NotificacaoResposta(
        String id,
        TipoNotificacao tipo,
        String titulo,
        String mensagem,
        String link,
        String fotoUrl,
        Instant dataHora,
        boolean lida) {

    public static NotificacaoResposta de(Notificacao notificacao) {
        return new NotificacaoResposta(notificacao.getId(), notificacao.getTipo(), notificacao.getTitulo(),
                notificacao.getMensagem(), notificacao.getLink(), notificacao.getFotoUrl(), notificacao.getDataHora(),
                notificacao.isLida());
    }
}
