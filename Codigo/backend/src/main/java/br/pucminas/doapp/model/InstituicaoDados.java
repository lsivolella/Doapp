package br.pucminas.doapp.model;

import java.time.Instant;

public record InstituicaoDados(
        TipoInstituicao tipoInstituicao,
        String responsavel,
        String cnpj,
        String razaoSocial,
        VerificacaoCnpj verificacao,
        Instant verificadoEm) {

    public InstituicaoDados(TipoInstituicao tipoInstituicao, String responsavel, String cnpj) {
        this(tipoInstituicao, responsavel, cnpj, null, null, null);
    }

    public boolean verificada() {
        return verificacao == VerificacaoCnpj.VERIFICADO;
    }

    public InstituicaoDados comVerificacao(String razaoSocial, VerificacaoCnpj verificacao, Instant verificadoEm) {
        return new InstituicaoDados(tipoInstituicao, responsavel, cnpj, razaoSocial, verificacao, verificadoEm);
    }
}
