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
import br.pucminas.doapp.service.push.AvisoPush;
import br.pucminas.doapp.service.push.EnvioPush;

/**
 * Avisar é um extra: se o banco falhar ao gravar o aviso,
 * o erro fica no log e a ação que o gerou segue normalmente.
 */
@Service
public class NotificacaoService {

    private static final Logger log = LoggerFactory.getLogger(NotificacaoService.class);

    private final NotificacaoRepository repository;
    private final ControleAcessoService acesso;
    private final Clock relogio;
    private final EnvioPush push;

    public NotificacaoService(NotificacaoRepository repository, ControleAcessoService acesso, Clock relogio,
            EnvioPush push) {
        this.repository = repository;
        this.acesso = acesso;
        this.relogio = relogio;
        this.push = push;
    }

    public void notificar(String usuarioId, TipoNotificacao tipo, String titulo, String mensagem, String link,
            String fotoUrl) {
        try {
            repository.save(new Notificacao(usuarioId, tipo, titulo, mensagem, link, fotoUrl, Instant.now(relogio)));
        } catch (DataAccessException e) {
            log.warn("Não foi possível gravar a notificação para o usuário {}", usuarioId, e);
        }
        push.enviar(usuarioId, new AvisoPush(titulo, mensagem, link, link));
    }

    public void avisarSobreDoacao(String usuarioId, Doacao doacao, String titulo, String mensagem, String link) {
        notificar(usuarioId, TipoNotificacao.STATUS, titulo.formatted(doacao.getTitulo()), mensagem, link,
                fotoDe(doacao));
    }

    public void avisarCombinacoes(Solicitacao pedido, List<Doacao> sugeridas) {
        if (sugeridas.isEmpty()) {
            return;
        }
        Doacao primeira = sugeridas.getFirst();
        String titulo = sugeridas.size() == 1
                ? "Uma doação combina com seu pedido"
                : "%d doações combinam com seu pedido".formatted(sugeridas.size());
        String mensagem = sugeridas.size() == 1
                ? "“%s” combina com “%s”.".formatted(primeira.getTitulo(), pedido.getTitulo())
                : "Veja as sugestões para “%s”.".formatted(pedido.getTitulo());
        notificar(pedido.getReceptorId(), TipoNotificacao.COMBINACAO, titulo, mensagem, "/pedidos/" + pedido.getId(),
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
