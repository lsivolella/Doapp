import { HandHeart } from 'lucide-react';
import { useEffect, useState } from 'react';

import Button from '@/components/Button/Button';
import InfoBanner from '@/components/InfoBanner';
import { ApiError } from '@/services/api';
import { buscarDoacao } from '@/services/doacoes';
import { pedirItem } from '@/services/reservas';
import type { Conversa } from '@/types/conversa';
import { pedidoAtivo } from '@/types/reserva';

type Situacao = 'verificando' | 'sem-interesse' | 'registrado' | 'nada';

function precisaVerificar({ item, souAutor, reserva }: Conversa) {
    return item.tipo === 'DOACAO' && !souAutor && !reserva;
}

/**
 * No teste de usabilidade, quem conversava com o doador achava que já tinha
 * pedido o item, e o doador nunca via essa pessoa na lista de interessados.
 * Nas conversas sobre uma doação disponível em que a pessoa ainda não tocou em
 * "Quero este item", este aviso explica a diferença e oferece o botão ali mesmo.
 */
function AvisoInteresse({ conversa }: { conversa: Conversa }) {
    const verificar = precisaVerificar(conversa);
    const doacaoId = conversa.item.id;
    const [situacao, setSituacao] = useState<Situacao>(verificar ? 'verificando' : 'nada');
    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState<string | null>(null);

    useEffect(() => {
        if (!verificar) return;
        let ativo = true;
        buscarDoacao(doacaoId)
            .then((doacao) => {
                if (!ativo) return;
                const temInteresse = doacao.minhaReserva && pedidoAtivo(doacao.minhaReserva.situacao);
                setSituacao(doacao.situacao === 'DISPONIVEL' && !doacao.souDoador && !temInteresse ? 'sem-interesse' : 'nada');
            })
            .catch(() => ativo && setSituacao('nada'));
        return () => {
            ativo = false;
        };
    }, [verificar, doacaoId]);

    async function registrar() {
        setEnviando(true);
        setErro(null);
        try {
            await pedirItem(doacaoId);
            setSituacao('registrado');
        } catch (e) {
            setErro(e instanceof ApiError ? e.message : 'Não foi possível registrar o seu interesse. Tente de novo em instantes.');
        } finally {
            setEnviando(false);
        }
    }

    if (situacao === 'registrado') {
        return (
            <InfoBanner role='status' tone='safe' icon={<HandHeart size={18} className='text-sage' />} className='mx-auto w-full max-w-md'>
                Interesse registrado. O doador já vê você na lista de interessados.
            </InfoBanner>
        );
    }
    if (situacao !== 'sem-interesse') return null;

    return (
        <InfoBanner
            title='Você ainda não demonstrou interesse'
            icon={<HandHeart size={18} />}
            className='mx-auto w-full max-w-md'
        >
            <p>Conversar não reserva o item. Para o doador ver você na lista de interessados, toque no botão abaixo.</p>
            <Button onClick={registrar} loading={enviando} className='mt-1 self-start'>
                Quero este item
            </Button>
            {erro && <p role='alert' className='text-caption text-danger'>{erro}</p>}
        </InfoBanner>
    );
}

export default AvisoInteresse;
