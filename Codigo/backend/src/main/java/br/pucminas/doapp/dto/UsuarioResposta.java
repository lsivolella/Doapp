package br.pucminas.doapp.dto;

import br.pucminas.doapp.model.InstituicaoDados;
import br.pucminas.doapp.model.LocalizacaoConta;
import br.pucminas.doapp.model.TipoConta;
import br.pucminas.doapp.model.Usuario;

public record UsuarioResposta(
        String id,
        TipoConta tipo,
        String nome,
        String email,
        String telefone,
        LocalizacaoConta localizacao,
        InstituicaoDados instituicao) {

    public UsuarioResposta(String id, TipoConta tipo, String nome, String email, String telefone,
            LocalizacaoConta localizacao) {
        this(id, tipo, nome, email, telefone, localizacao, null);
    }

    public static UsuarioResposta de(Usuario usuario) {
        return new UsuarioResposta(usuario.getId(), usuario.getTipo(), usuario.getNome(), usuario.getEmail(),
                usuario.getTelefone(), usuario.getLocalizacao(), usuario.getInstituicao());
    }
}
