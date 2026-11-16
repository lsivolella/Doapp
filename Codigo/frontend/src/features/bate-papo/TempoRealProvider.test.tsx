import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as tempoReal from '@/services/tempoReal';
import type { EventoBatePapo } from '@/types/eventoBatePapo';

import { useEventosBatePapo, useTempoReal } from './contextoTempoReal';
import TempoRealProvider from './TempoRealProvider';

vi.mock('@/services/tempoReal');

const servico = vi.mocked(tempoReal);

function Ouvinte({ aoReceber }: { aoReceber: (evento: EventoBatePapo) => void }) {
    useEventosBatePapo(aoReceber);
    return <p>{useTempoReal().conectado ? 'Conectado' : 'Desconectado'}</p>;
}

describe('TempoRealProvider', () => {
    let opcoes: Parameters<typeof tempoReal.conectarBatePapo>[0];
    const desconectar = vi.fn();

    beforeEach(() => {
        vi.resetAllMocks();
        servico.conectarBatePapo.mockImplementation((recebidas) => {
            opcoes = recebidas;
            return desconectar;
        });
    });

    it('conecta uma vez e repassa os eventos para quem está ouvindo', () => {
        const aoReceber = vi.fn();
        render(<TempoRealProvider><Ouvinte aoReceber={aoReceber} /></TempoRealProvider>);

        expect(screen.getByText('Desconectado')).toBeInTheDocument();
        act(() => opcoes.aoMudarConexao(true));
        expect(screen.getByText('Conectado')).toBeInTheDocument();

        const evento: EventoBatePapo = { tipo: 'LEITURA', conversaId: 'c1', mensagem: null };
        act(() => opcoes.aoReceber(evento));

        expect(aoReceber).toHaveBeenCalledWith(evento);
        expect(servico.conectarBatePapo).toHaveBeenCalledTimes(1);
    });

    it('desconecta ao sair da conta', () => {
        const { unmount } = render(<TempoRealProvider><p>App</p></TempoRealProvider>);

        unmount();

        expect(desconectar).toHaveBeenCalled();
    });
});
