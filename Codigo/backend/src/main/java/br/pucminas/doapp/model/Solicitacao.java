package br.pucminas.doapp.model;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("solicitacoes")
public class Solicitacao {

    @Id
    private String id;

    @Indexed
    private String receptorId;

    private String titulo;
    private String descricao;
    private String categoriaId;
    private Urgencia urgencia;
    private Localizacao localizacao;

    private List<Foto> fotosReferencia = new ArrayList<>();

    @Indexed
    private SituacaoSolicitacao situacao;

    private Instant dataCadastro;
    private Instant atualizadaEm;
    private Instant deletadoEm;

    protected Solicitacao() {
    }

    public Solicitacao(String receptorId, Instant agora) {
        this.receptorId = receptorId;
        this.situacao = SituacaoSolicitacao.ABERTA;
        this.dataCadastro = agora;
        this.atualizadaEm = agora;
    }

    public boolean ehAberta() {
        return situacao == SituacaoSolicitacao.ABERTA;
    }

    public void cancelar(Instant agora) {
        if (!ehAberta()) {
            throw new IllegalStateException("Só um pedido aberto pode ser cancelado.");
        }
        this.situacao = SituacaoSolicitacao.CANCELADA;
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
        fotosReferencia.add(foto);
    }

    public Foto removerFoto(String fotoId) {
        Foto foto = fotosReferencia.stream()
                .filter(atual -> atual.id().equals(fotoId))
                .findFirst()
                .orElse(null);
        fotosReferencia.remove(foto);
        return foto;
    }

    public List<Foto> getFotosReferencia() {
        return Collections.unmodifiableList(fotosReferencia);
    }

    public String getId() {
        return id;
    }

    public String getReceptorId() {
        return receptorId;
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

    public String getCategoriaId() {
        return categoriaId;
    }

    public void setCategoriaId(String categoriaId) {
        this.categoriaId = categoriaId;
    }

    public Urgencia getUrgencia() {
        return urgencia;
    }

    public void setUrgencia(Urgencia urgencia) {
        this.urgencia = urgencia;
    }

    public Localizacao getLocalizacao() {
        return localizacao;
    }

    public void setLocalizacao(Localizacao localizacao) {
        this.localizacao = localizacao;
    }

    public SituacaoSolicitacao getSituacao() {
        return situacao;
    }

    public Instant getDataCadastro() {
        return dataCadastro;
    }

    public Instant getAtualizadaEm() {
        return atualizadaEm;
    }

    public Instant getDeletadoEm() {
        return deletadoEm;
    }
}
