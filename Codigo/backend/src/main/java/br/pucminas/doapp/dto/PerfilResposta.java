package br.pucminas.doapp.dto;

import java.util.List;

/** Painel do perfil (F06): "pedindo" e "recebidos" juntam solicitações e reservas. */
public record PerfilResposta(
        Contadores contadores,
        List<DoacaoResposta> doando,
        List<DoacaoResposta> doados,
        Pedidos pedindo,
        Pedidos recebidos) {

    public record Contadores(int doando, int doados, int pedindo, int recebidos) {
    }

    public record Pedidos(List<SolicitacaoResposta> solicitacoes, List<ReservaResposta> reservas) {

        public int total() {
            return solicitacoes.size() + reservas.size();
        }
    }

    public static PerfilResposta de(List<DoacaoResposta> doando, List<DoacaoResposta> doados, Pedidos pedindo,
            Pedidos recebidos) {
        var contadores = new Contadores(doando.size(), doados.size(), pedindo.total(), recebidos.total());
        return new PerfilResposta(contadores, doando, doados, pedindo, recebidos);
    }
}
