import type { ItemConversa } from '@/types/conversa';

export function rotuloTipoItem(item: ItemConversa) {
  return item.tipo === 'DOACAO' ? 'Doação' : 'Pedido';
}

export function caminhoDoItem(item: ItemConversa) {
  return item.tipo === 'DOACAO' ? `/doacoes/${item.id}` : `/pedidos/${item.id}`;
}
