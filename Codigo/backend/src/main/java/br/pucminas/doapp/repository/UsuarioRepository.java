package br.pucminas.doapp.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import br.pucminas.doapp.model.Usuario;
import br.pucminas.doapp.model.VerificacaoCnpj;

public interface UsuarioRepository extends MongoRepository<Usuario, String> {

    Optional<Usuario> findByEmail(String email);

    boolean existsByEmail(String email);

    List<Usuario> findByInstituicaoVerificacao(VerificacaoCnpj verificacao);
}
