export type TipoNotificacao = 'COMBINACAO' | 'MENSAGEM' | 'STATUS';

export type Notificacao = {
  id: string;
  tipo: TipoNotificacao;
  mensagem: string;
  link: string | null;
  fotoUrl: string | null;
  dataHora: string;
  lida: boolean;
};
