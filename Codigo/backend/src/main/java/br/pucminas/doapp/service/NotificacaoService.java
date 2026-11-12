package br.pucminas.doapp.service;

import java.time.Clock;
import java.time.Instant;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import br.pucminas.doapp.dto.FotoResposta;
import br.pucminas.doapp.dto.NotificacaoResposta;
import br.pucminas.doapp.exception.RecursoNaoEncontradoException;
import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.Notificacao;
import br.pucminas.doapp.model.Solicitacao;
import br.pucminas.doapp.model.TipoNotificacao;
import br.pucminas.doapp.repository.NotificacaoRepository;

/**
 * Central de notificações (F27). Avisar é um extra: se o banco falhar ao gravar o aviso,
 * o erro fica no log e a ação que o gerou segue normalmente.
 */
@Service
public class NotificacaoService {

    private static final Logger log = LoggerFactory.getLogger(NotificacaoService.class);

    private final NotificacaoRepository repository;
    private final ControleAcessoService acesso;
    private final Clock relogio;

    public NotificacaoService(NotificacaoRepository repository, ControleAcessoService acesso, Clock relogio) {
        this.repository = repository;
        this.acesso = acesso;
        this.relogio = relogio;
    }

    public void notificar(String usuarioId, TipoNotificacao tipo, String mensagem, String link, String fotoUrl) {
        try {
            repository.save(new Notificacao(usuarioId, tipo, mensagem, link, fotoUrl, Instant.now(relogio)));
        } catch (DataAccessException e) {
            log.warn("Não foi possível gravar a notificação para o usuário {}", usuarioId, e);
        }
    }

    /** Aviso de mudança de status de uma doação, com a primeira foto dela como miniatura. */
    public void avisarSobreDoacao(String usuarioId, Doacao doacao, String mensagem, String link) {
        notificar(usuarioId, TipoNotificacao.STATUS, mensagem.formatted(doacao.getTitulo()), link, fotoDe(doacao));
    }

    /** Avisa quem fez o pedido sobre as doações recém-sugeridas a ele, num aviso só. */
    public void avisarCombinacoes(Solicitacao pedido, List<Doacao> sugeridas) {
        if (sugeridas.isEmpty()) {
            return;
        }
        Doacao primeira = sugeridas.getFirst();
        String mensagem = sugeridas.size() == 1
                ? "Encontramos “%s” para o seu pedido “%s”.".formatted(primeira.getTitulo(), pedido.getTitulo())
                : "Encontramos %d doações para o seu pedido “%s”.".formatted(sugeridas.size(), pedido.getTitulo());
        notificar(pedido.getReceptorId(), TipoNotificacao.COMBINACAO, mensagem, "/pedidos/" + pedido.getId(),
                fotoDe(primeira));
    }

    private static String fotoDe(Doacao doacao) {
        return doacao.getFotos().isEmpty() ? null
                : FotoResposta.de(doacao.getId(), doacao.getFotos().getFirst()).url();
    }

    public List<NotificacaoResposta> listar(int limite) {
        return repository.findByUsuarioIdOrderByDataHoraDesc(acesso.idUsuarioAtual(), PageRequest.of(0, limite))
                .stream()
                .map(NotificacaoResposta::de)
                .toList();
    }

    public long contarNaoLidas() {
        return repository.countByUsuarioIdAndLidaFalse(acesso.idUsuarioAtual());
    }

    public NotificacaoResposta marcarLida(String id) {
        Notificacao notificacao = repository.findByIdAndUsuarioId(id, acesso.idUsuarioAtual())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Notificação não encontrada."));
        if (!notificacao.isLida()) {
            notificacao.marcarLida();
            notificacao = repository.save(notificacao);
        }
        return NotificacaoResposta.de(notificacao);
    }

    public void marcarTodasLidas() {
        List<Notificacao> naoLidas = repository.findByUsuarioIdAndLidaFalse(acesso.idUsuarioAtual());
        naoLidas.forEach(Notificacao::marcarLida);
        repository.saveAll(naoLidas);
    }
}
