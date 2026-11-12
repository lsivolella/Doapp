package br.pucminas.doapp.exception;

import java.util.List;

public record ErroResposta(int status, String erro, String mensagem, List<CampoInvalido> campos) {

    public record CampoInvalido(String campo, String mensagem) {
    }

    public static ErroResposta de(int status, String erro, String mensagem) {
        return new ErroResposta(status, erro, mensagem, List.of());
    }
}
