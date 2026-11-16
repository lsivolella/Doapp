package br.pucminas.doapp.service.push;

import java.net.URI;
import java.time.Clock;
import java.util.List;

import org.springframework.stereotype.Service;

import br.pucminas.doapp.dto.InscricaoPushRequisicao;
import br.pucminas.doapp.exception.ConflitoException;
import br.pucminas.doapp.exception.DadosInvalidosException;
import br.pucminas.doapp.model.InscricaoPush;
import br.pucminas.doapp.repository.InscricaoPushRepository;
import br.pucminas.doapp.service.ControleAcessoService;

@Service
public class InscricoesPush {

    static final String APARELHO_NAO_SUPORTADO = "Não foi possível ativar as notificações neste aparelho.";
    private static final List<String> SERVICOS_DE_PUSH = List.of(
            "fcm.googleapis.com", "push.services.mozilla.com", "notify.windows.com", "push.apple.com");

    private final InscricaoPushRepository repository;
    private final EnvioPush envio;
    private final ControleAcessoService acesso;
    private final Clock relogio;

    public InscricoesPush(InscricaoPushRepository repository, EnvioPush envio, ControleAcessoService acesso,
            Clock relogio) {
        this.repository = repository;
        this.envio = envio;
        this.acesso = acesso;
        this.relogio = relogio;
    }

    public void inscrever(InscricaoPushRequisicao dados) {
        if (!envio.ativo()) {
            throw new ConflitoException("As notificações no celular ainda não estão disponíveis.");
        }
        validar(dados);
        String usuarioId = acesso.idUsuarioAtual();
        InscricaoPush inscricao = repository.findByEndpoint(dados.endpoint())
                .map(existente -> {
                    existente.renovar(usuarioId, dados.keys().p256dh(), dados.keys().auth(), relogio.instant());
                    return existente;
                })
                .orElseGet(() -> new InscricaoPush(usuarioId, dados.endpoint(), dados.keys().p256dh(),
                        dados.keys().auth(), relogio.instant()));
        repository.save(inscricao);
    }

    public void cancelar(String endpoint) {
        repository.deleteByEndpointAndUsuarioId(endpoint, acesso.idUsuarioAtual());
    }

    private static void validar(InscricaoPushRequisicao dados) {
        try {
            URI destino = URI.create(dados.endpoint());
            String host = destino.getHost();
            boolean servicoConhecido = host != null && SERVICOS_DE_PUSH.stream()
                    .anyMatch(servico -> host.equals(servico) || host.endsWith("." + servico));
            boolean chavesValidas = ChavesEc.base64(dados.keys().p256dh()).length == 65
                    && ChavesEc.base64(dados.keys().auth()).length == 16;
            if (!"https".equals(destino.getScheme()) || !servicoConhecido || !chavesValidas) {
                throw new DadosInvalidosException("endpoint", APARELHO_NAO_SUPORTADO);
            }
        } catch (IllegalArgumentException ex) {
            throw new DadosInvalidosException("endpoint", APARELHO_NAO_SUPORTADO);
        }
    }
}
