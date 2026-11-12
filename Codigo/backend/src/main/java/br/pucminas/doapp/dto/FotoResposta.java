package br.pucminas.doapp.dto;

import br.pucminas.doapp.model.Foto;

public record FotoResposta(String id, String url, String tipo, long tamanho) {

    public static FotoResposta de(String doacaoId, Foto foto) {
        return new FotoResposta(foto.id(), "/api/fotos/" + doacaoId + "/" + foto.arquivo(), foto.tipo(), foto.tamanho());
    }
}
