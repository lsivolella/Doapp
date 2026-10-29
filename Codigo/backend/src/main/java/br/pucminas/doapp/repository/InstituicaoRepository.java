package br.pucminas.doapp.repository;

import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import br.pucminas.doapp.model.Instituicao;

public interface InstituicaoRepository extends MongoRepository<Instituicao, String> {

    Optional<Instituicao> findByCodigo(Long codigo);

    Optional<Instituicao> findTopByOrderByCodigoDesc();
}
