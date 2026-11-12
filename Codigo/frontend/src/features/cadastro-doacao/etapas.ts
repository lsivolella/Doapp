import type { ComponentType } from 'react';

import EtapaDetalhes from './campos/EtapaDetalhes';
import EtapaFotos from './campos/EtapaFotos';
import EtapaLocalizacao from './campos/EtapaLocalizacao';
import EtapaRevisao from './campos/EtapaRevisao';

type Etapa = {
  titulo: string;
  destaque?: string;
  descricao: string;
  edicao?: { titulo: string; descricao: string };
  dicas?: string[];
  Conteudo?: ComponentType;
};

export const CONTEUDO_ETAPAS: Etapa[] = [
  {
    titulo: 'Mostre o item com',
    destaque: 'boas fotos',
    descricao: 'Fotos claras ajudam quem precisa a decidir. A primeira vira a capa do anúncio.',
    dicas: ['Use luz natural, perto de uma janela.', 'Mostre detalhes e possíveis defeitos.'],
    Conteudo: EtapaFotos,
  },
  {
    titulo: 'Conte sobre',
    descricao: 'Dê um nome claro, escolha a categoria e conte em que estado o item está.',
    dicas: ['Escolha a categoria mais específica possível.', 'Ser honesto sobre a condição gera confiança.'],
    Conteudo: EtapaDetalhes,
  },
  {
    titulo: 'Como entregar',
    descricao: 'Informe só o bairro, usado para mostrar a distância aproximada, e como prefere fazer a entrega.',
    dicas: ['A distância é sempre aproximada para quem vê o anúncio.', 'Ponto de encontro em local público é a opção mais segura.'],
    Conteudo: EtapaLocalizacao,
  },
  {
    titulo: 'Revise e publique',
    descricao: 'Confira como o anúncio vai aparecer. Você pode editar qualquer parte antes de publicar.',
    edicao: { titulo: 'Revise e salve', descricao: 'Confira como o anúncio vai ficar. Você pode mudar qualquer parte antes de salvar.' },
    Conteudo: EtapaRevisao,
  },
];

export function textosDaEtapa(etapa: Etapa, edicao: boolean) {
  return edicao && etapa.edicao ? etapa.edicao : { titulo: etapa.titulo, descricao: etapa.descricao };
}

export function destaqueDaEtapa(etapa: Etapa, nomeDoItem: string) {
  return etapa.destaque ?? (nomeDoItem.trim() || 'o seu item');
}
