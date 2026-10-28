// Regras do cadastro de solicitações (pedidos).
// Espelham o bloco doapp.solicitacoes do application.yml e as constantes de RegrasSolicitacao:
// ao mudar um valor lá, mude aqui também.

export const SOLICITACAO = {
  tituloMinimo: 3,
  tituloMaximo: 90,
  descricaoMaximo: 500,
  localMaximo: 60,
} as const;
