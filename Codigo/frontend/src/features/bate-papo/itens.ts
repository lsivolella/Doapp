import type { ItemConversa } from '@/types/conversa';

/** "Doação" ou "Pedido", para dizer de que tipo é o item. */
export function rotuloTipoItem(item: ItemConversa) {
  return item.tipo === 'DOACAO' ? 'Doação' : 'Pedido';
}

/** Link para a página do item. */
export function caminhoDoItem(item: ItemConversa) {
  return item.tipo === 'DOACAO' ? `/doacoes/${item.id}` : `/pedidos/${item.id}`;
}
