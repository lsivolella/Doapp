package br.pucminas.doapp.service.fotos;

import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

import br.pucminas.doapp.model.Foto;

public interface ArmazenamentoFotos {

    Foto salvar(String doacaoId, MultipartFile arquivo);

    Resource carregar(String doacaoId, String arquivo);

    void remover(String doacaoId, String arquivo);

    void removerTodas(String doacaoId);
}
