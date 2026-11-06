import { useEffect, useState } from 'react';

import { ApiError } from '@/services/api';
import { buscarReserva, listarPedidosDaDoacao } from '@/services/reservas';
import type { Reserva } from '@/types/reserva';

function mensagemDeErro(e: unknown, padrao: string) {
  if (e instanceof ApiError && e.status === 404) return 'Não encontramos este pedido.';
  return e instanceof ApiError ? e.message : padrao;
}

type Resultado<T> = { chave: string; dados: T | null; erro: string | null };

/** Pedido de reserva (GET /api/reservas/{id}); `atualizar` troca pelo que a API devolveu depois de uma ação. */
export function useReserva(id: string | undefined) {
  const [resultado, setResultado] = useState<Resultado<Reserva> | null>(null);

  useEffect(() => {
    if (!id) return;
    let ativo = true;
    buscarReserva(id)
      .then((reserva) => ativo && setResultado({ chave: id, dados: reserva, erro: null }))
      .catch((e: unknown) => ativo && setResultado({ chave: id, dados: null, erro: mensagemDeErro(e, 'Não foi possível carregar o pedido.') }));
    return () => {
      ativo = false;
    };
  }, [id]);

  const atual = resultado?.chave === id ? resultado : null;

  return {
    reserva: atual?.dados ?? null,
    carregando: !!id && !atual,
    erro: id ? (atual?.erro ?? null) : 'Não encontramos este pedido.',
    atualizar: (reserva: Reserva) => setResultado({ chave: reserva.id, dados: reserva, erro: null }),
  };
}

/** Pedidos de uma doação, para o doador (GET /api/doacoes/{id}/reservas). */
export function usePedidosDaDoacao(doacaoId: string, ativo: boolean) {
  const [resultado, setResultado] = useState<Resultado<Reserva[]> | null>(null);

  useEffect(() => {
    if (!ativo) return;
    let vivo = true;
    listarPedidosDaDoacao(doacaoId)
      .then((pedidos) => vivo && setResultado({ chave: doacaoId, dados: pedidos, erro: null }))
      .catch((e: unknown) => vivo && setResultado({ chave: doacaoId, dados: null, erro: mensagemDeErro(e, 'Não foi possível carregar os pedidos.') }));
    return () => {
      vivo = false;
    };
  }, [doacaoId, ativo]);

  const atual = resultado?.chave === doacaoId ? resultado : null;

  return { pedidos: atual?.dados ?? [], carregando: ativo && !atual, erro: atual?.erro ?? null };
}
