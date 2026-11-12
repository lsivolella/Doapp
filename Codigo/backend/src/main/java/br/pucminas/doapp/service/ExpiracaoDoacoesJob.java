package br.pucminas.doapp.service;

import java.time.Clock;
import java.time.Instant;
import java.util.EnumSet;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import br.pucminas.doapp.model.Doacao;
import br.pucminas.doapp.model.Reserva;
import br.pucminas.doapp.model.SituacaoDoacao;
import br.pucminas.doapp.model.SituacaoReserva;
import br.pucminas.doapp.repository.DoacaoRepository;
import br.pucminas.doapp.repository.ReservaRepository;

/**
 * Desativa as doações disponíveis cujo prazo terminou, no horário de {@code doapp.doacoes.expiracao-cron},
 * e encerra os pedidos de reserva que ainda esperavam resposta. Doações reservadas não expiram.
 * O doador e quem tinha pedido o item são avisados.
 */
@Component
public class ExpiracaoDoacoesJob {

    private static final Logger log = LoggerFactory.getLogger(ExpiracaoDoacoesJob.class);

    private final DoacaoRepository repository;
    private final ReservaRepository reservas;
    private final NotificacaoService notificacoes;
    private final Clock relogio;

    public ExpiracaoDoacoesJob(DoacaoRepository repository, ReservaRepository reservas, NotificacaoService notificacoes,
            Clock relogio) {
        this.repository = repository;
        this.reservas = reservas;
        this.notificacoes = notificacoes;
        this.relogio = relogio;
    }

    /** Devolve quantas doações expiraram. */
    @Scheduled(cron = "${doapp.doacoes.expiracao-cron}", zone = "${doapp.fuso-horario}")
    public int expirarVencidas() {
        Instant agora = Instant.now(relogio);
        List<Doacao> vencidas = repository.findBySituacaoAndExpiraEmBefore(SituacaoDoacao.DISPONIVEL, agora);
        if (vencidas.isEmpty()) {
            return 0;
        }
        vencidas.forEach(doacao -> doacao.expirar(agora));
        repository.saveAll(vencidas);
        vencidas.forEach(doacao -> encerrarPedidos(doacao, agora));
        log.info("Expiração: {} doações desativadas por fim do prazo", vencidas.size());
        return vencidas.size();
    }

    private void encerrarPedidos(Doacao doacao, Instant agora) {
        List<Reserva> pendentes = reservas.findByDoacaoIdAndSituacaoInOrderByCriadaEmAsc(
                doacao.getId(), EnumSet.of(SituacaoReserva.PENDENTE));
        pendentes.forEach(pendente -> pendente.encerrar(agora));
        reservas.saveAll(pendentes);
        notificacoes.avisarSobreDoacao(doacao.getDoadorId(), doacao,
                "O prazo de “%s” terminou e ela saiu da vitrine.", "/doacoes/" + doacao.getId());
        pendentes.forEach(pendente -> notificacoes.avisarSobreDoacao(pendente.getReceptorId(), doacao,
                "“%s” não está mais disponível.", "/reservas/" + pendente.getId()));
    }
}
