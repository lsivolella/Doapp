import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/services/api';
import * as combinacoes from '@/services/combinacoes';

import { sugestao } from './testes/dados';
import { useSugestoes } from './useSugestoes';

vi.mock('@/services/combinacoes');

const servico = vi.mocked(combinacoes);

describe('useSugestoes', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it('carrega as sugestões do pedido informado', async () => {
        servico.listarSugestoes.mockResolvedValue([sugestao()]);

        const { result } = renderHook(() => useSugestoes('s1'));

        expect(result.current.carregando).toBe(true);
        await waitFor(() => expect(result.current.sugestoes).toHaveLength(1));
        expect(result.current.carregando).toBe(false);
        expect(servico.listarSugestoes).toHaveBeenCalledWith('s1');
    });

    it('remove da lista a sugestão respondida', async () => {
        servico.listarSugestoes.mockResolvedValue([sugestao(), sugestao({ id: 'c2' })]);
        const { result } = renderHook(() => useSugestoes());
        await waitFor(() => expect(result.current.sugestoes).toHaveLength(2));

        act(() => result.current.remover('c1'));

        expect(result.current.sugestoes.map((item) => item.id)).toEqual(['c2']);
    });

    it('mostra a mensagem da API quando falha', async () => {
        servico.listarSugestoes.mockRejectedValue(new ApiError(500, 'Erro no servidor.'));

        const { result } = renderHook(() => useSugestoes());

        await waitFor(() => expect(result.current.erro).toBe('Erro no servidor.'));
    });
});
