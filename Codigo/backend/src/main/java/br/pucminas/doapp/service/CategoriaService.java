package br.pucminas.doapp.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import br.pucminas.doapp.dto.CategoriaResposta;
import br.pucminas.doapp.exception.RecursoNaoEncontradoException;
import br.pucminas.doapp.model.Categoria;
import br.pucminas.doapp.repository.CategoriaRepository;

@Service
public class CategoriaService {

    public static final String ALIMENTOS = "Alimentos";

    /** Entrou depois do teste de usabilidade (#32): bicicletas, bolas e patins não tinham onde ficar. */
    public static final String ESPORTES_E_LAZER = "Esportes e lazer";

    static final List<String> CATEGORIAS_INICIAIS = List.of(
            "Roupas",
            "Calçados",
            "Acessórios",
            "Bebê e gestante",
            "Brinquedos",
            ESPORTES_E_LAZER,
            "Livros e material escolar",
            "Móveis",
            "Eletrodomésticos",
            "Eletrônicos",
            "Utensílios de cozinha",
            "Cama, mesa e banho",
            ALIMENTOS,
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

    public Optional<Categoria> procurar(String id) {
        return id == null ? Optional.empty() : repository.findById(id);
    }

    public int criarCategoriasIniciais() {
        List<Categoria> faltando = CATEGORIAS_INICIAIS.stream()
                .filter(nome -> !repository.existsByNome(nome))
                .map(Categoria::new)
                .toList();
        repository.saveAll(faltando);
        return faltando.size();
    }
}
