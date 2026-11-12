package br.pucminas.doapp.repository;

import java.util.List;

import br.pucminas.doapp.model.Doacao;

/** Busca de doações publicadas por texto e filtros combináveis. */
public interface DoacaoBuscaOperacoes {

    List<Doacao> buscar(DoacaoFiltro filtro, int limite);
}
