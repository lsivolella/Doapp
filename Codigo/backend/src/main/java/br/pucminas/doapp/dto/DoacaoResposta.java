package br.pucminas.doapp.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import br.pucminas.doapp.model.Condicao;
import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.FormaEntrega;
import br.pucminas.doapp.model.Localizacao;
import br.pucminas.doapp.model.SituacaoDoacao;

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
        Instant deletadoEm,
        boolean souDoador,
        ReservaResumo minhaReserva,
        Integer totalPedidos,
        String doadorNome,
        boolean doadorVerificado) {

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
                doacao.getDeletadoEm(),
                false,
                null,
                null,
                null,
                false);
    }

    public DoacaoResposta paraUsuario(boolean souDoador, ReservaResumo minhaReserva, Integer totalPedidos) {
        return new DoacaoResposta(id, titulo, descricao, fotos, categoria, tags, condicao, formasEntrega, validade,
                naoPerecivel, localizacao, situacao, dataCadastro, atualizadaEm, publicadaEm, expiraEm, reservadaEm,
                entregueEm, deletadoEm, souDoador, minhaReserva, totalPedidos, doadorNome, doadorVerificado);
    }

    public DoacaoResposta comDoador(String nome, boolean verificado) {
        return new DoacaoResposta(id, titulo, descricao, fotos, categoria, tags, condicao, formasEntrega, validade,
                naoPerecivel, localizacao, situacao, dataCadastro, atualizadaEm, publicadaEm, expiraEm, reservadaEm,
                entregueEm, deletadoEm, souDoador, minhaReserva, totalPedidos, nome, verificado);
    }

    public DoacaoResposta comSelo(boolean verificado) {
        return comDoador(doadorNome, verificado);
    }
}
