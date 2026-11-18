package br.pucminas.doapp.service.cnpj;

public class ConsultaCnpjIndisponivelException extends RuntimeException {

    public ConsultaCnpjIndisponivelException(String mensagem, Throwable causa) {
        super(mensagem, causa);
    }
}
