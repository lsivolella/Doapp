package br.pucminas.doapp.repository;

/**
 * Filtros da busca de doações. Qualquer campo nulo ou em branco é ignorado, o
 * que permite combinar texto, categoria e cidade livremente.
 *
 * @param texto     termo procurado no título, na descrição e nas tags
 * @param categoriaId categoria exata da doação
 * @param cidade    cidade da doação (sem diferenciar acento e maiúsculas)
 */
public record DoacaoFiltro(String texto, String categoriaId, String cidade) {

    public static DoacaoFiltro porTexto(String texto) {
        return new DoacaoFiltro(texto, null, null);
    }

    public boolean temTexto() {
        return texto != null && !texto.isBlank();
    }

    public boolean temCategoria() {
        return categoriaId != null && !categoriaId.isBlank();
    }

    public boolean temCidade() {
        return cidade != null && !cidade.isBlank();
    }
}
