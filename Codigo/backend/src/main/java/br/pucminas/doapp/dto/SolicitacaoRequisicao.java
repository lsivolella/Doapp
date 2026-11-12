package br.pucminas.doapp.dto;

import br.pucminas.doapp.model.Localizacao;
import br.pucminas.doapp.model.Urgencia;

public record SolicitacaoRequisicao(
        String titulo,
        String descricao,
        String categoriaId,
        Urgencia urgencia,
        Localizacao localizacao) {
}
