package br.pucminas.doapp.service.cnpj;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import br.pucminas.doapp.model.Usuario;
import br.pucminas.doapp.model.VerificacaoCnpj;
import br.pucminas.doapp.repository.UsuarioRepository;

@Component
public class VerificacaoInstituicoesJob {

    private static final Logger log = LoggerFactory.getLogger(VerificacaoInstituicoesJob.class);

    private final UsuarioRepository usuarios;
    private final VerificacaoInstituicaoService verificacao;

    public VerificacaoInstituicoesJob(UsuarioRepository usuarios, VerificacaoInstituicaoService verificacao) {
        this.usuarios = usuarios;
        this.verificacao = verificacao;
    }

    @Scheduled(cron = "${doapp.brasilapi.reverificacao-cron:0 15 * * * *}", zone = "${doapp.fuso-horario}")
    public int reverificarPendentes() {
        List<Usuario> pendentes = usuarios.findByInstituicaoVerificacao(VerificacaoCnpj.PENDENTE);
        int resolvidas = 0;
        for (Usuario usuario : pendentes) {
            var resultado = verificacao.reverificar(usuario.getInstituicao());
            if (resultado.verificacao() != VerificacaoCnpj.PENDENTE) {
                usuario.verificarInstituicao(resultado);
                usuarios.save(usuario);
                resolvidas++;
            }
        }
        if (!pendentes.isEmpty()) {
            log.info("Verificação de CNPJ: {} de {} instituições pendentes resolvidas", resolvidas, pendentes.size());
        }
        return resolvidas;
    }
}
