import { createContext } from 'react';

export type ContadorNotificacoes = { naoLidas: number; recarregar: () => void };

export const NotificacoesContext = createContext<ContadorNotificacoes>({ naoLidas: 0, recarregar: () => {} });
