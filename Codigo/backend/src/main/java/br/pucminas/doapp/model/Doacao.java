package br.pucminas.doapp.model;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("doacoes")
public class Doacao {

    @Id
    private String id;

    @Indexed
    private String doadorId;

    private String titulo;
    private String descricao;
    private List<Foto> fotos = new ArrayList<>();
    private String categoriaId;
    private List<String> tags = new ArrayList<>();
    private Condicao condicao;
    private Set<FormaEntrega> formasEntrega = new HashSet<>();

    private LocalDate validade;
    private Boolean naoPerecivel;

    private Localizacao localizacao;

    @Indexed
    private SituacaoDoacao situacao;

    private Instant dataCadastro;
    private Instant atualizadaEm;
    private Instant publicadaEm;
    private Instant expiraEm;

    private String receptorId;
    private String reservaId;
    private Instant reservadaEm;
    private Instant entregueEm;

    private Instant deletadoEm;

    protected Doacao() {
    }

    public Doacao(String doadorId, Instant agora) {
        this.doadorId = doadorId;
        this.situacao = SituacaoDoacao.RASCUNHO;
        this.dataCadastro = agora;
        this.atualizadaEm = agora;
    }

    public boolean ehRascunho() {
        return situacao == SituacaoDoacao.RASCUNHO;
    }

    public void publicar(Instant agora, Duration prazo) {
        if (!ehRascunho()) {
            throw new IllegalStateException("Só um rascunho pode ser publicado.");
        }
        this.situacao = SituacaoDoacao.DISPONIVEL;
        this.publicadaEm = agora;
        this.expiraEm = agora.plus(prazo);
        this.atualizadaEm = agora;
    }

    public void expirar(Instant agora) {
        if (situacao != SituacaoDoacao.DISPONIVEL) {
            throw new IllegalStateException("Só uma doação disponível pode expirar.");
        }
        this.situacao = SituacaoDoacao.EXPIRADA;
        this.atualizadaEm = agora;
    }

    public boolean ehDisponivel() {
        return situacao == SituacaoDoacao.DISPONIVEL;
    }

    public void reservar(String reservaId, String receptorId, Instant agora) {
        if (!ehDisponivel()) {
            throw new IllegalStateException("Só uma doação disponível pode ser reservada.");
        }
        this.situacao = SituacaoDoacao.RESERVADA;
        this.reservaId = reservaId;
        this.receptorId = receptorId;
        this.reservadaEm = agora;
        this.atualizadaEm = agora;
    }

    public void liberarReserva(Instant agora) {
        if (situacao != SituacaoDoacao.RESERVADA) {
            throw new IllegalStateException("Só uma doação reservada pode voltar a ficar disponível.");
        }
        this.situacao = SituacaoDoacao.DISPONIVEL;
        this.reservaId = null;
        this.receptorId = null;
        this.reservadaEm = null;
        this.atualizadaEm = agora;
    }

    public void entregar(Instant agora) {
        if (situacao != SituacaoDoacao.RESERVADA) {
            throw new IllegalStateException("Só uma doação reservada pode ser entregue.");
        }
        this.situacao = SituacaoDoacao.ENTREGUE;
        this.entregueEm = agora;
        this.atualizadaEm = agora;
    }

    public void cancelar(Instant agora) {
        if (!ehDisponivel()) {
            throw new IllegalStateException("Só uma doação disponível pode ser cancelada.");
        }
        this.situacao = SituacaoDoacao.CANCELADA;
        this.atualizadaEm = agora;
    }

    public boolean estaExcluida() {
        return deletadoEm != null;
    }

    public void excluir(Instant agora) {
        this.deletadoEm = agora;
        this.atualizadaEm = agora;
    }

    public void reativar(Instant agora) {
        this.deletadoEm = null;
        this.atualizadaEm = agora;
    }

    public void registrarAlteracao(Instant agora) {
        this.atualizadaEm = agora;
    }

    public void adicionarFoto(Foto foto) {
        fotos.add(foto);
    }

    public Foto removerFoto(String fotoId) {
        Foto foto = buscarFoto(fotoId);
        fotos.remove(foto);
        return foto;
    }

    public Foto buscarFoto(String fotoId) {
        return fotos.stream()
                .filter(foto -> foto.id().equals(fotoId))
                .findFirst()
                .orElse(null);
    }

    public void reordenarFotos(List<String> ordem) {
        fotos.sort(Comparator.comparingInt(foto -> {
            int posicao = ordem.indexOf(foto.id());
            return posicao < 0 ? Integer.MAX_VALUE : posicao;
        }));
    }

    public String getId() {
        return id;
    }

    public String getDoadorId() {
        return doadorId;
    }

    public String getTitulo() {
        return titulo;
    }

    public void setTitulo(String titulo) {
        this.titulo = titulo;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public List<Foto> getFotos() {
        return Collections.unmodifiableList(fotos);
    }

    public String getCategoriaId() {
        return categoriaId;
    }

    public void setCategoriaId(String categoriaId) {
        this.categoriaId = categoriaId;
    }

    public List<String> getTags() {
        return Collections.unmodifiableList(tags);
    }

    public void setTags(List<String> tags) {
        this.tags = new ArrayList<>(tags);
    }

    public Condicao getCondicao() {
        return condicao;
    }

    public void setCondicao(Condicao condicao) {
        this.condicao = condicao;
    }

    public Set<FormaEntrega> getFormasEntrega() {
        return Collections.unmodifiableSet(formasEntrega);
    }

    public void setFormasEntrega(Set<FormaEntrega> formasEntrega) {
        this.formasEntrega = new HashSet<>(formasEntrega);
    }

    public LocalDate getValidade() {
        return validade;
    }

    public void setValidade(LocalDate validade) {
        this.validade = validade;
    }

    public Boolean getNaoPerecivel() {
        return naoPerecivel;
    }

    public void setNaoPerecivel(Boolean naoPerecivel) {
        this.naoPerecivel = naoPerecivel;
    }

    public Localizacao getLocalizacao() {
        return localizacao;
    }

    public void setLocalizacao(Localizacao localizacao) {
        this.localizacao = localizacao;
    }

    public SituacaoDoacao getSituacao() {
        return situacao;
    }

    public Instant getDataCadastro() {
        return dataCadastro;
    }

    public Instant getAtualizadaEm() {
        return atualizadaEm;
    }

    public Instant getPublicadaEm() {
        return publicadaEm;
    }

    public Instant getExpiraEm() {
        return expiraEm;
    }

    public String getReceptorId() {
        return receptorId;
    }

    public String getReservaId() {
        return reservaId;
    }

    public Instant getReservadaEm() {
        return reservadaEm;
    }

    public Instant getEntregueEm() {
        return entregueEm;
    }

    public Instant getDeletadoEm() {
        return deletadoEm;
    }
}
