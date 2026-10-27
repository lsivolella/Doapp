import { CalendarDays, Clock, Zap, type LucideIcon } from 'lucide-react';

import type { Urgencia } from '@/services/solicitacoes';

type TextosUrgencia = { valor: Urgencia; rotulo: string; descricao: string; icone: LucideIcon };

/** Como cada urgência aparece na tela, na ordem de escolha. O back-end só conhece o valor. */
export const URGENCIAS: TextosUrgencia[] = [
  { valor: 'BAIXA', rotulo: 'Sem pressa', descricao: 'Posso esperar algumas semanas.', icone: CalendarDays },
  { valor: 'MEDIA', rotulo: 'Em breve', descricao: 'Preciso nos próximos dias.', icone: Clock },
  { valor: 'ALTA', rotulo: 'Urgente', descricao: 'Preciso o quanto antes.', icone: Zap },
];

export function textosDaUrgencia(valor: Urgencia): TextosUrgencia {
  return URGENCIAS.find((urgencia) => urgencia.valor === valor) ?? URGENCIAS[0];
}
