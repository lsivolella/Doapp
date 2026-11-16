package br.pucminas.doapp.dto;

public record EventoBatePapo(Tipo tipo, String conversaId, MensagemResposta mensagem) {

    public enum Tipo {
        MENSAGEM,
        LEITURA
    }

    public static EventoBatePapo mensagem(String conversaId, MensagemResposta mensagem) {
        return new EventoBatePapo(Tipo.MENSAGEM, conversaId, mensagem);
    }

    public static EventoBatePapo leitura(String conversaId) {
        return new EventoBatePapo(Tipo.LEITURA, conversaId, null);
    }
}
