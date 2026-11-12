export type TipoNotificacao = 'COMBINACAO' | 'MENSAGEM' | 'STATUS';

/** Notificação como a API devolve (NotificacaoResposta). `link` é uma rota do próprio app. */
export type Notificacao = {
  id: string;
  tipo: TipoNotificacao;
  mensagem: string;
  link: string | null;
  fotoUrl: string | null;
  dataHora: string;
  lida: boolean;
};
