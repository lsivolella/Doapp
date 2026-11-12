package br.pucminas.doapp.dto;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

import br.pucminas.doapp.model.Condicao;
import br.pucminas.doapp.model.FormaEntrega;
import br.pucminas.doapp.model.Localizacao;

public record DoacaoRascunhoRequisicao(
        String titulo,
        String descricao,
        List<String> ordemFotos,
        String categoriaId,
        List<String> tags,
        Condicao condicao,
        Set<FormaEntrega> formasEntrega,
        LocalDate validade,
        Boolean naoPerecivel,
        Localizacao localizacao) {
}
