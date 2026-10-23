package br.pucminas.doapp.service;

import java.util.List;

import org.springframework.stereotype.Service;

import br.pucminas.doapp.dto.CategoriaResposta;
import br.pucminas.doapp.exception.RecursoNaoEncontradoException;
import br.pucminas.doapp.model.Categoria;
import br.pucminas.doapp.repository.CategoriaRepository;

@Service
public class CategoriaService {

    /** Categorias criadas na primeira vez que a API sobe. */
    static final List<String> CATEGORIAS_INICIAIS = List.of(
            "Roupas",
            "Calçados",
            "Acessórios",
            "Bebê e gestante",
            "Brinquedos",
            "Livros e material escolar",
            "Móveis",
            "Eletrodomésticos",
            "Eletrônicos",
            "Utensílios de cozinha",
            "Cama, mesa e banho",
            "Alimentos",
            "Higiene e limpeza",
            "Outros");

    private final CategoriaRepository repository;

    public CategoriaService(CategoriaRepository repository) {
        this.repository = repository;
    }

    public List<CategoriaResposta> listar() {
        return repository.findAllByOrderByNomeAsc().stream()
                .map(CategoriaResposta::de)
                .toList();
    }

    public Categoria buscar(String id) {
        return repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Categoria não encontrada."));
    }

    /** Cria só as categorias iniciais que ainda não existem; pode rodar várias vezes. */
    public int criarCategoriasIniciais() {
        List<Categoria> faltando = CATEGORIAS_INICIAIS.stream()
                .filter(nome -> !repository.existsByNome(nome))
                .map(Categoria::new)
                .toList();
        repository.saveAll(faltando);
        return faltando.size();
    }
}
