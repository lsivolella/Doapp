import type { ComponentType } from 'react';

import EtapaCategorias from './campos/EtapaCategorias';
import EtapaLocalizacao from './campos/EtapaLocalizacao';
import EtapaNomeMidia from './campos/EtapaNomeMidia';
import EtapaRevisao from './campos/EtapaRevisao';

type Etapa = {
  titulo: string;
  descricao: string;
  /** Dicas da coluna lateral; a revisão não tem lateral. */
  dicas?: string[];
  /** Campos da etapa. */
  Conteudo?: ComponentType;
};

/** Textos de cada etapa do assistente, na ordem de ETAPAS. */
export const CONTEUDO_ETAPAS: Etapa[] = [
  {
    titulo: 'Como se chama o seu item?',
    descricao: 'Dê um nome claro, conte como ele é e adicione fotos.',
    dicas: ['Use boa iluminação e um fundo neutro.', 'Mostre detalhes e possíveis defeitos.'],
    Conteudo: EtapaNomeMidia,
  },
  {
    titulo: 'Categoria e condição',
    descricao: 'Categorias e tags ajudam o item a aparecer nas buscas. Conte também em que estado ele está.',
    dicas: ['Escolha a categoria mais específica possível.', 'Ser honesto sobre a condição gera confiança.'],
    Conteudo: EtapaCategorias,
  },
  {
    titulo: 'Localização e entrega',
    descricao: 'Informe só o bairro, usado para mostrar a distância aproximada, e como prefere fazer a entrega.',
    dicas: ['A distância é sempre aproximada para quem vê o anúncio.', 'Ponto de encontro em local público é a opção mais segura.'],
    Conteudo: EtapaLocalizacao,
  },
  {
    titulo: 'Revise e publique',
    descricao: 'Confira como o anúncio vai aparecer. Você pode editar qualquer parte antes de publicar.',
    Conteudo: EtapaRevisao,
  },
];
