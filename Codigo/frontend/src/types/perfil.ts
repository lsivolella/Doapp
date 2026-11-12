import type { Doacao } from './doacao';
import type { Reserva } from './reserva';
import type { Solicitacao } from './solicitacao';

export type Pedidos = { solicitacoes: Solicitacao[]; reservas: Reserva[] };

export type Contadores = { doando: number; doados: number; pedindo: number; recebidos: number };

export type Perfil = {
  contadores: Contadores;
  doando: Doacao[];
  doados: Doacao[];
  pedindo: Pedidos;
  recebidos: Pedidos;
};
