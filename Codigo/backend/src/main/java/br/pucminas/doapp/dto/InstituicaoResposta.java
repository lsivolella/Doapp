package br.pucminas.doapp.dto;

import br.pucminas.doapp.model.Instituicao;

public record InstituicaoResposta(Long codigo, String tipo, String responsavel, String cnpj, EnderecoDados endereco) {

    public static InstituicaoResposta de(Instituicao instituicao) {
        var endereco = instituicao.getEndereco();
        return new InstituicaoResposta(instituicao.getCodigo(), instituicao.getTipo().name(),
                instituicao.getResponsavel(), instituicao.getCnpj(),
                new EnderecoDados(endereco.getLogradouro(), endereco.getNumero(), endereco.getComplemento(),
                        endereco.getBairro(), endereco.getCidade(), endereco.getEstado(), endereco.getCep()));
    }
}
