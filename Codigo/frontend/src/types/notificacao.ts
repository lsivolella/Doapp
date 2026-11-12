export type TipoNotificacao = 'COMBINACAO' | 'MENSAGEM' | 'STATUS';

export type Notificacao = {
  id: string;
  tipo: TipoNotificacao;
  titulo: string | null;
  mensagem: string;
  link: string | null;
  fotoUrl: string | null;
  dataHora: string;
  lida: boolean;
};
