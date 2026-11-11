import { Eye, HandHeart, MapPinned, ShieldAlert, UserLock, type LucideIcon } from 'lucide-react';

export type TopicoSeguranca = { titulo: string; icone: LucideIcon; dicas: string[] };

/** Dicas de segurança do bate-papo (F32), em tópicos curtos para quem tem pouca familiaridade com apps. */
export const TOPICOS_SEGURANCA: TopicoSeguranca[] = [
  {
    titulo: 'Proteja seus dados',
    icone: UserLock,
    dicas: [
      'Converse só pelo Doapp. Não passe telefone, e-mail ou redes sociais logo de início.',
      'Nunca envie seu endereço completo, documentos ou fotos deles.',
      'O Doapp não pede senha nem código por mensagem.',
    ],
  },
  {
    titulo: 'Na hora de combinar',
    icone: MapPinned,
    dicas: [
      'Marque a entrega num lugar público e movimentado, como uma praça, igreja ou estação.',
      'Prefira o horário do dia e, se puder, vá acompanhado.',
      'Avise alguém de confiança aonde você vai e com quem.',
    ],
  },
  {
    titulo: 'Desconfie se',
    icone: Eye,
    dicas: [
      'Pedirem dinheiro, Pix ou "taxa de entrega". Doação no Doapp é sempre gratuita.',
      'Mandarem links para outros sites ou pedirem para sair do aplicativo.',
      'Pressionarem você a decidir rápido ou a ir até um lugar isolado.',
    ],
  },
  {
    titulo: 'Na entrega',
    icone: HandHeart,
    dicas: [
      'Confira o item antes de levar. Se não for o combinado, tudo bem desistir.',
      'Depois de receber, confirme o recebimento no pedido para concluir a doação.',
    ],
  },
  {
    titulo: 'Se algo der errado',
    icone: ShieldAlert,
    dicas: [
      'Pare a conversa e não vá ao encontro se algo parecer estranho.',
      'Em caso de ameaça ou perigo, ligue 190.',
    ],
  },
];

/** O resumo que aparece no início de toda conversa, antes da primeira mensagem. */
export const AVISO_PRIMEIRA_MENSAGEM = [
  'Combine a entrega num lugar público e movimentado.',
  'Não passe endereço completo, documentos ou dados de banco.',
  'Doação é gratuita: desconfie de quem pedir dinheiro ou Pix.',
];
