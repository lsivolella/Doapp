package br.pucminas.doapp.dto;

import java.time.Instant;

import br.pucminas.doapp.model.Mensagem;

public record MensagemResposta(String id, String conteudo, Instant enviadaEm, boolean minha, boolean lida) {

    public static MensagemResposta de(Mensagem mensagem, String usuarioId) {
        return new MensagemResposta(mensagem.getId(), mensagem.getConteudo(), mensagem.getEnviadaEm(),
                usuarioId.equals(mensagem.getRemetenteId()), mensagem.isLida());
    }
}
