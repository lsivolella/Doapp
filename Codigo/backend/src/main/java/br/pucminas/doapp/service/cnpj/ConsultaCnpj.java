package br.pucminas.doapp.service.cnpj;

import java.util.Optional;

public interface ConsultaCnpj {

    Optional<DadosCnpj> consultar(String cnpj);
}
