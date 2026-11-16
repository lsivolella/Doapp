import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import * as push from '@/services/push';

import { desligar, estadoAtual, ligar } from './notificacoesNoCelular';

vi.mock('@/services/push');

const servico = vi.mocked(push);
const CHAVE = 'BBQrcecx0h-8D-kvm745TClHEULgAcIpun_oI8GlKSq2APSIm-dDANpRA_Jy0nstRW7bOAkYFc5M-c-HpIWZo8I';

function simularNavegador(permissao: NotificationPermission, inscricaoExistente: unknown = null) {
    const inscricao = {
        endpoint: 'https://fcm.googleapis.com/fcm/send/abc',
        toJSON: () => ({ endpoint: 'https://fcm.googleapis.com/fcm/send/abc', keys: { p256dh: 'p', auth: 'a' } }),
        unsubscribe: vi.fn().mockResolvedValue(true),
    };
    const pushManager = {
        getSubscription: vi.fn().mockResolvedValue(inscricaoExistente),
        subscribe: vi.fn().mockResolvedValue(inscricao),
    };
    const notificacao = Object.assign(function Notification() {}, {
        permission: permissao,
        requestPermission: vi.fn().mockResolvedValue('granted'),
    });
    vi.stubGlobal('Notification', notificacao);
    vi.stubGlobal('PushManager', function PushManager() {});
    vi.stubGlobal('navigator', Object.assign(Object.create(navigator), {
        serviceWorker: { ready: Promise.resolve({ pushManager }), controller: {} },
    }));
    return { inscricao, pushManager, notificacao };
}

describe('notificações no celular', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        servico.buscarChavePush.mockResolvedValue({ chavePublica: CHAVE });
        servico.inscreverAparelho.mockResolvedValue(undefined);
        servico.cancelarAparelho.mockResolvedValue(undefined);
    });

    afterEach(() => vi.unstubAllGlobals());

    it('sem service worker não tem suporte', async () => {
        vi.stubGlobal('navigator', Object.create(navigator));

        await expect(estadoAtual()).resolves.toBe('sem-suporte');
    });

    it('sem chave na API fica indisponível', async () => {
        simularNavegador('default');
        servico.buscarChavePush.mockResolvedValue({ chavePublica: null });

        await expect(estadoAtual()).resolves.toBe('indisponivel');
    });

    it('permissão negada aparece como bloqueado', async () => {
        simularNavegador('denied');

        await expect(estadoAtual()).resolves.toBe('bloqueado');
    });

    it('ligar pede permissão, inscreve com a chave da API e guarda na API', async () => {
        const { pushManager, notificacao } = simularNavegador('default');

        await expect(ligar()).resolves.toBe('ligado');

        expect(notificacao.requestPermission).toHaveBeenCalled();
        const opcoes = pushManager.subscribe.mock.calls[0][0];
        expect(opcoes.userVisibleOnly).toBe(true);
        expect(opcoes.applicationServerKey).toHaveLength(65);
        expect(servico.inscreverAparelho).toHaveBeenCalledWith(
            expect.objectContaining({ endpoint: 'https://fcm.googleapis.com/fcm/send/abc' }));
    });

    it('desligar apaga na API e no navegador', async () => {
        const { inscricao } = simularNavegador('granted');
        const existente = inscricao;
        simularNavegador('granted', existente);

        await expect(desligar()).resolves.toBe('desligado');

        expect(servico.cancelarAparelho).toHaveBeenCalledWith('https://fcm.googleapis.com/fcm/send/abc');
        expect(existente.unsubscribe).toHaveBeenCalled();
    });
});
