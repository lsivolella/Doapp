package br.pucminas.doapp.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import br.pucminas.doapp.model.InscricaoPush;

public interface InscricaoPushRepository extends MongoRepository<InscricaoPush, String> {

    List<InscricaoPush> findByUsuarioId(String usuarioId);

    Optional<InscricaoPush> findByEndpoint(String endpoint);

    void deleteByEndpointAndUsuarioId(String endpoint, String usuarioId);
}
