package br.pucminas.doapp.repository;

import java.util.List;

import br.pucminas.doapp.model.Solicitacao;

/** Busca de pedidos abertos por texto e filtros combináveis. */
public interface SolicitacaoBuscaOperacoes {

    List<Solicitacao> buscar(SolicitacaoFiltro filtro, int limite);
}
