package br.pucminas.doapp.repository;

import br.pucminas.doapp.model.Urgencia;

/**
 * Filtros da busca de pedidos. Qualquer campo nulo ou em branco é ignorado, o
 * que permite combinar texto, categoria, cidade e urgência livremente.
 *
 * @param texto       termo procurado no título e na descrição
 * @param categoriaId categoria exata do pedido
 * @param cidade      cidade do pedido (sem diferenciar acento e maiúsculas)
 * @param urgencia    urgência do pedido
 */
public record SolicitacaoFiltro(String texto, String categoriaId, String cidade, Urgencia urgencia) {

    public static SolicitacaoFiltro porTexto(String texto) {
        return new SolicitacaoFiltro(texto, null, null, null);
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

    public boolean temUrgencia() {
        return urgencia != null;
    }
}
