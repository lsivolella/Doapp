import type { Localizacao } from '@/types/doacao';

export type ItemCompartilhado = {
  tipo: 'doacao' | 'pedido';
  id: string;
  titulo: string;
  localizacao?: Localizacao | null;
};

const CAMINHO_PREVIA = { doacao: 'doacoes', pedido: 'pedidos' } as const;

export function linkCompartilhavel({ tipo, id }: ItemCompartilhado, origem = window.location.origin) {
  return `${origem}/api/compartilhar/${CAMINHO_PREVIA[tipo]}/${encodeURIComponent(id)}`;
}

function textoLocal(localizacao?: Localizacao | null) {
  return [localizacao?.bairro, localizacao?.cidade].filter(Boolean).join(', ');
}

export function textoCompartilhado(item: ItemCompartilhado) {
  const local = textoLocal(item.localizacao);
  if (item.tipo === 'pedido') {
    return local
      ? `Alguém em ${local} precisa de: ${item.titulo}. Você pode ajudar pelo Doapp?`
      : `Alguém precisa de: ${item.titulo}. Você pode ajudar pelo Doapp?`;
  }
  return local
    ? `Olha essa doação no Doapp: ${item.titulo}, em ${local}. É de graça!`
    : `Olha essa doação no Doapp: ${item.titulo}. É de graça!`;
}

export function linkWhatsApp(item: ItemCompartilhado, origem?: string) {
  return `https://wa.me/?text=${encodeURIComponent(`${textoCompartilhado(item)} ${linkCompartilhavel(item, origem)}`)}`;
}
