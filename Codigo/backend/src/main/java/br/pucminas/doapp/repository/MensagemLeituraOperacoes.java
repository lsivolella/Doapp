package br.pucminas.doapp.repository;

public interface MensagemLeituraOperacoes {

    /** Marca como lidas, numa operação só, as mensagens da conversa que a outra pessoa enviou ao usuário. */
    void marcarComoLidas(String conversaId, String leitorId);
}
