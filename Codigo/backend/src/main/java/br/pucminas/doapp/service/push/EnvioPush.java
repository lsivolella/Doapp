package br.pucminas.doapp.service.push;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.time.Clock;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import br.pucminas.doapp.config.PushProperties;
import br.pucminas.doapp.model.InscricaoPush;
import br.pucminas.doapp.repository.InscricaoPushRepository;
import tools.jackson.databind.json.JsonMapper;

@Service
public class EnvioPush {

    private static final Logger log = LoggerFactory.getLogger(EnvioPush.class);
    private static final String UM_DIA = "86400";

    private final InscricaoPushRepository inscricoes;
    private final CanalPush canal;
    private final JsonMapper json;
    private final PushProperties propriedades;
    private final Vapid vapid;

    public EnvioPush(InscricaoPushRepository inscricoes, CanalPush canal, JsonMapper json, PushProperties propriedades,
            Clock relogio) {
        this.inscricoes = inscricoes;
        this.canal = canal;
        this.json = json;
        this.propriedades = propriedades;
        this.vapid = criarVapid(propriedades, relogio);
    }

    private static Vapid criarVapid(PushProperties propriedades, Clock relogio) {
        if (!propriedades.ativo()) {
            log.info("Notificações push desligadas: defina PUSH_CHAVE_PUBLICA e PUSH_CHAVE_PRIVADA para ligar.");
            return null;
        }
        try {
            return new Vapid(propriedades.chavePublica(), propriedades.chavePrivada(), propriedades.assunto(), relogio);
        } catch (GeneralSecurityException | IllegalArgumentException ex) {
            log.error("Chaves VAPID inválidas; as notificações push ficam desligadas.", ex);
            return null;
        }
    }

    public boolean ativo() {
        return vapid != null;
    }

    public String chavePublica() {
        return ativo() ? propriedades.chavePublica() : null;
    }

    @Async
    public void enviar(String usuarioId, AvisoPush aviso) {
        if (!ativo()) {
            return;
        }
        byte[] conteudo = json.writeValueAsString(aviso).getBytes(StandardCharsets.UTF_8);
        inscricoes.findByUsuarioId(usuarioId).forEach(inscricao -> enviarPara(inscricao, conteudo));
    }

    private void enviarPara(InscricaoPush inscricao, byte[] conteudo) {
        try {
            URI destino = URI.create(inscricao.getEndpoint());
            byte[] corpo = CriptografiaPush.cifrar(ChavesEc.base64(inscricao.getP256dh()),
                    ChavesEc.base64(inscricao.getAuth()), conteudo);
            int status = canal.enviar(destino, Map.of(
                    "TTL", UM_DIA,
                    "Urgency", "normal",
                    "Content-Type", "application/octet-stream",
                    "Content-Encoding", "aes128gcm",
                    "Authorization", vapid.autorizacao(destino)), corpo);
            if (status == 404 || status == 410) {
                inscricoes.delete(inscricao);
            } else if (status >= 300) {
                log.warn("O serviço de push respondeu {} para uma inscrição do usuário {}", status, inscricao.getUsuarioId());
            }
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
        } catch (Exception ex) {
            log.warn("Não foi possível enviar o push para o usuário {}: {}", inscricao.getUsuarioId(), ex.getMessage());
        }
    }
}
