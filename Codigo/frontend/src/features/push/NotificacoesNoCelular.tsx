import { BellRing, Download } from 'lucide-react';
import { useEffect, useState } from 'react';

import Button from '@/components/Button/Button';
import Toggle from '@/components/Toggle';

import { desligar, estadoAtual, ligar, type EstadoPush } from './notificacoesNoCelular';
import { useInstalarApp } from './useInstalarApp';

const AVISOS: Partial<Record<EstadoPush, string>> = {
    'sem-suporte': 'Este navegador não permite notificações. No celular, abra o Doapp pelo Chrome ou instale o app na tela inicial.',
    indisponivel: 'As notificações no celular ainda não estão disponíveis.',
    bloqueado: 'As notificações estão bloqueadas para o Doapp. Libere nas configurações do navegador e volte aqui.',
};

function NotificacoesNoCelular() {
    const [estado, setEstado] = useState<EstadoPush | null>(null);
    const [mudando, setMudando] = useState(false);
    const [erro, setErro] = useState<string | null>(null);
    const { podeInstalar, instalar } = useInstalarApp();

    useEffect(() => {
        let ativo = true;
        estadoAtual()
            .then((atual) => ativo && setEstado(atual))
            .catch(() => ativo && setEstado('indisponivel'));
        return () => {
            ativo = false;
        };
    }, []);

    async function alternar(ligado: boolean) {
        setMudando(true);
        setErro(null);
        try {
            setEstado(ligado ? await ligar() : await desligar());
        } catch {
            setErro('Não foi possível mudar as notificações agora. Tente de novo em instantes.');
        } finally {
            setMudando(false);
        }
    }

    const aviso = estado ? AVISOS[estado] : undefined;

    return (
        <section aria-labelledby='titulo-celular' className='flex flex-col gap-5 rounded-painel bg-surface p-6 shadow-card md:p-8'>
            <div className='flex flex-col gap-1'>
                <h2 id='titulo-celular' className='flex items-center gap-2 font-display text-title-3 font-semibold'>
                    <BellRing size={20} aria-hidden />
                    Avisos no celular
                </h2>
                <p className='text-body text-muted'>
                    Receba um aviso quando chegar uma mensagem, alguém pedir o seu item ou aparecer uma doação para o seu pedido, mesmo com o Doapp fechado.
                </p>
            </div>
            {estado === 'ligado' || estado === 'desligado' ? (
                <div aria-busy={mudando || undefined}>
                    <Toggle
                        label='Avisos neste aparelho'
                        description={estado === 'ligado' ? 'Ligados. Você pode desligar quando quiser.' : 'Desligados. O navegador vai pedir sua permissão.'}
                        checked={estado === 'ligado'}
                        onChange={(ligado) => {
                            if (!mudando) void alternar(ligado);
                        }}
                    />
                </div>
            ) : estado === null ? (
                <p role='status' className='text-body text-muted'>Verificando este aparelho…</p>
            ) : (
                <p className='rounded-card bg-surface-soft p-4 text-body text-muted'>{aviso}</p>
            )}
            {erro && <p role='alert' className='text-body text-danger'>{erro}</p>}
            {podeInstalar && (
                <Button variant='outline' icon={<Download size={18} aria-hidden />} onClick={() => void instalar()} className='self-start'>
                    Instalar o Doapp na tela inicial
                </Button>
            )}
        </section>
    );
}

export default NotificacoesNoCelular;
