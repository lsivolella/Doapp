package br.pucminas.doapp.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import br.pucminas.doapp.model.Notificacao;

public interface NotificacaoRepository extends MongoRepository<Notificacao, String> {

    List<Notificacao> findByUsuarioIdOrderByDataHoraDesc(String usuarioId, Pageable pageable);

    List<Notificacao> findByUsuarioIdAndLidaFalse(String usuarioId);

    long countByUsuarioIdAndLidaFalse(String usuarioId);

    Optional<Notificacao> findByIdAndUsuarioId(String id, String usuarioId);
}
