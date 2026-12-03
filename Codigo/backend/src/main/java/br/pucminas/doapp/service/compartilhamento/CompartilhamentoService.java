package br.pucminas.doapp.service.compartilhamento;

import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.Foto;
import br.pucminas.doapp.model.Localizacao;
import br.pucminas.doapp.model.SituacaoDoacao;
import br.pucminas.doapp.model.SituacaoSolicitacao;
import br.pucminas.doapp.model.Solicitacao;
import br.pucminas.doapp.repository.DoacaoRepository;
import br.pucminas.doapp.repository.SolicitacaoRepository;

@Service
public class CompartilhamentoService {

    static final String TITULO_NEUTRO = "Doapp: doe e receba perto de você";
    static final String DOACAO_INDISPONIVEL = "Esta doação não está mais disponível, mas tem muitas outras perto de você no Doapp.";
    static final String PEDIDO_INDISPONIVEL = "Este pedido já foi atendido ou encerrado. Veja outros pedidos perto de você no Doapp.";

    private final DoacaoRepository doacoes;
    private final SolicitacaoRepository solicitacoes;
    private final String urlApp;

    public CompartilhamentoService(DoacaoRepository doacoes, SolicitacaoRepository solicitacoes,
            @Value("${doapp.url-app}") String urlApp) {
        this.doacoes = doacoes;
        this.solicitacoes = solicitacoes;
        this.urlApp = urlApp.replaceAll("/+$", "");
    }

    public String doacao(String id) {
        String destino = urlApp + "/doacoes/" + id;
        Previa previa = doacoes.findById(id)
                .filter(doacao -> !doacao.estaExcluida())
                .filter(doacao -> doacao.getSituacao() == SituacaoDoacao.DISPONIVEL
                        || doacao.getSituacao() == SituacaoDoacao.RESERVADA)
                .map(doacao -> new Previa(
                        doacao.getTitulo() + " · Doação no Doapp",
                        descricaoDoacao(doacao),
                        imagem(doacao.getId(), doacao.getFotos()),
                        destino))
                .orElseGet(() -> new Previa(TITULO_NEUTRO, DOACAO_INDISPONIVEL, null, destino));
        return PaginaPrevia.html(previa);
    }

    public String pedido(String id) {
        String destino = urlApp + "/pedidos/" + id;
        Previa previa = solicitacoes.findById(id)
                .filter(pedido -> !pedido.estaExcluida() && pedido.getSituacao() == SituacaoSolicitacao.ABERTA)
                .map(pedido -> new Previa(
                        "Alguém precisa de: " + pedido.getTitulo(),
                        descricaoPedido(pedido),
                        imagem(pedido.getId(), pedido.getFotosReferencia()),
                        destino))
                .orElseGet(() -> new Previa(TITULO_NEUTRO, PEDIDO_INDISPONIVEL, null, destino));
        return PaginaPrevia.html(previa);
    }

    private static String descricaoDoacao(Doacao doacao) {
        String local = local(doacao.getLocalizacao());
        String onde = local.isEmpty() ? "" : " em " + local;
        return doacao.getSituacao() == SituacaoDoacao.RESERVADA
                ? "Doação reservada" + onde + ". Veja outras parecidas no Doapp."
                : "Doação gratuita" + onde + ". Peça pelo Doapp e combine a entrega pelo bate-papo.";
    }

    private static String descricaoPedido(Solicitacao pedido) {
        String local = local(pedido.getLocalizacao());
        return local.isEmpty()
                ? "Você tem um item parado em casa? Ajude pelo Doapp."
                : "Pedido em " + local + ". Você tem um item parado em casa? Ajude pelo Doapp.";
    }

    private static String local(Localizacao localizacao) {
        if (localizacao == null) {
            return "";
        }
        return Stream.of(localizacao.bairro(), localizacao.cidade())
                .filter(parte -> parte != null && !parte.isBlank())
                .collect(Collectors.joining(", "));
    }

    private String imagem(String id, List<Foto> fotos) {
        return fotos == null || fotos.isEmpty() ? null : urlApp + "/api/fotos/" + id + "/" + fotos.getFirst().arquivo();
    }
}
