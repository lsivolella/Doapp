import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as push from './notificacoesNoCelular';
import NotificacoesNoCelular from './NotificacoesNoCelular';

vi.mock('./notificacoesNoCelular');

const servico = vi.mocked(push);

describe('NotificacoesNoCelular', () => {
    beforeEach(() => vi.resetAllMocks());

    it('liga os avisos só depois do toque da pessoa', async () => {
        servico.estadoAtual.mockResolvedValue('desligado');
        servico.ligar.mockResolvedValue('ligado');
        render(<NotificacoesNoCelular />);

        const chave = await screen.findByRole('switch', { name: 'Avisos neste aparelho' });
        expect(chave).toHaveAttribute('aria-checked', 'false');
        expect(servico.ligar).not.toHaveBeenCalled();

        await userEvent.click(chave);

        expect(servico.ligar).toHaveBeenCalled();
        expect(chave).toHaveAttribute('aria-checked', 'true');
    });

    it('desliga quando a pessoa quiser', async () => {
        servico.estadoAtual.mockResolvedValue('ligado');
        servico.desligar.mockResolvedValue('desligado');
        render(<NotificacoesNoCelular />);

        await userEvent.click(await screen.findByRole('switch', { name: 'Avisos neste aparelho' }));

        expect(servico.desligar).toHaveBeenCalled();
    });

    it('navegador sem suporte explica o que fazer, sem botão', async () => {
        servico.estadoAtual.mockResolvedValue('sem-suporte');
        render(<NotificacoesNoCelular />);

        expect(await screen.findByText(/Este navegador não permite notificações/)).toBeInTheDocument();
        expect(screen.queryByRole('switch')).not.toBeInTheDocument();
    });

    it('permissão bloqueada ensina a liberar', async () => {
        servico.estadoAtual.mockResolvedValue('bloqueado');
        render(<NotificacoesNoCelular />);

        expect(await screen.findByText(/Libere nas configurações do navegador/)).toBeInTheDocument();
    });
});
