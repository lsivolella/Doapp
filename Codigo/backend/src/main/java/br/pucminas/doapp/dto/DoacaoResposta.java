package br.pucminas.doapp.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import br.pucminas.doapp.model.Condicao;
import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.FormaEntrega;
import br.pucminas.doapp.model.Localizacao;
import br.pucminas.doapp.model.SituacaoDoacao;

/**
 * Doação devolvida pela API. Não traz o id do doador nem o do receptor, para não expor ninguém (RNF03).
 *
 * <p>Os três últimos campos dependem de quem olha, e só vêm preenchidos ao buscar uma doação: {@code souDoador};
 * {@code minhaReserva}, o pedido do usuário logado para esta doação; e {@code totalPedidos}, quantos pedidos
 * pendentes o doador tem para analisar (nulo para os demais).
 */
public record DoacaoResposta(
        String id,
        String titulo,
        String descricao,
        List<FotoResposta> fotos,
        CategoriaResposta categoria,
        List<String> tags,
        Condicao condicao,
        List<FormaEntrega> formasEntrega,
        LocalDate validade,
        Boolean naoPerecivel,
        Localizacao localizacao,
        SituacaoDoacao situacao,
        Instant dataCadastro,
        Instant atualizadaEm,
        Instant publicadaEm,
        Instant expiraEm,
        Instant reservadaEm,
        Instant entregueEm,
        boolean souDoador,
        ReservaResumo minhaReserva,
        Integer totalPedidos) {

    /** Monta a resposta; a categoria vem à parte porque a doação só guarda o id dela. */
    public static DoacaoResposta de(Doacao doacao, CategoriaResposta categoria) {
        return new DoacaoResposta(
                doacao.getId(),
                doacao.getTitulo(),
                doacao.getDescricao(),
                doacao.getFotos().stream().map(foto -> FotoResposta.de(doacao.getId(), foto)).toList(),
                categoria,
                doacao.getTags(),
                doacao.getCondicao(),
                doacao.getFormasEntrega().stream().sorted().toList(),
                doacao.getValidade(),
                doacao.getNaoPerecivel(),
                doacao.getLocalizacao(),
                doacao.getSituacao(),
                doacao.getDataCadastro(),
                doacao.getAtualizadaEm(),
                doacao.getPublicadaEm(),
                doacao.getExpiraEm(),
                doacao.getReservadaEm(),
                doacao.getEntregueEm(),
                false,
                null,
                null);
    }

    /** Acrescenta o que depende de quem olha a doação. */
    public DoacaoResposta paraUsuario(boolean souDoador, ReservaResumo minhaReserva, Integer totalPedidos) {
        return new DoacaoResposta(id, titulo, descricao, fotos, categoria, tags, condicao, formasEntrega, validade,
                naoPerecivel, localizacao, situacao, dataCadastro, atualizadaEm, publicadaEm, expiraEm, reservadaEm,
                entregueEm, souDoador, minhaReserva, totalPedidos);
    }
}
