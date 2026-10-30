import { CirclePlus, House, Menu, MessagesSquare, UserRound, type LucideIcon } from 'lucide-react';

export type ItemNavegacao = { rotulo: string; para: string; icone: LucideIcon };

export const NAVEGACAO: ItemNavegacao[] = [
  { rotulo: 'Início', para: '/', icone: House },
  { rotulo: 'Bate-papo', para: '/bate-papo', icone: MessagesSquare },
  { rotulo: 'Adicionar', para: '/adicionar', icone: CirclePlus },
  { rotulo: 'Você', para: '/conta', icone: UserRound },
  { rotulo: 'Menu', para: '/menu', icone: Menu },
];
