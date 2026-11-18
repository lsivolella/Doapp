import type { Mensagem } from './conversa';

export type EventoBatePapo =
  | { tipo: 'MENSAGEM'; conversaId: string; mensagem: Mensagem }
  | { tipo: 'LEITURA'; conversaId: string; mensagem: null };
