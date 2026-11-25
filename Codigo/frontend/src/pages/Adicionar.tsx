import { Gift, HandHeart, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import CartaoAcao from '@/components/CartaoAcao';
import FaixaRascunho from '@/components/FaixaRascunho';
import InfoBanner from '@/components/InfoBanner';
import RotuloNumerado from '@/components/RotuloNumerado';
import { buscarRascunho } from '@/services/doacoes';
import type { Doacao } from '@/types/doacao';

function useRascunhoDoacao() {
    const [rascunho, setRascunho] = useState<Doacao | null>(null);

    useEffect(() => {
        let ativo = true;
        buscarRascunho()
            .then((doacao) => ativo && setRascunho(doacao ?? null))
            .catch(() => ativo && setRascunho(null));
        return () => {
            ativo = false;
        };
    }, []);

    return rascunho;
}

function Adicionar() {
    const rascunho = useRascunhoDoacao();

    return (
        <div className='mx-auto flex max-w-6xl flex-col gap-8 py-6 md:py-10'>
            <header className='flex flex-col gap-3 md:items-center md:py-6 md:text-center'>
                <RotuloNumerado>Adicionar</RotuloNumerado>
                <h1 className='font-display text-title-1 font-light text-balance md:text-[3.5rem] md:leading-tight'>
                    O que você quer fazer <strong className='font-extrabold'>hoje?</strong>
                </h1>
            </header>

            <div className='grid gap-5 md:grid-cols-2'>
                <CartaoAcao
                    escuro
                    icone={<Gift size={30} />}
                    titulo='Doar um item'
                    descricao='Tem algo em bom estado parado em casa? Anuncie para alguém do seu bairro.'
                    pontos={['Leva uns 2 minutos', 'Você escolhe quem recebe']}
                    acao='Cadastrar item'
                    destino='/adicionar/item'
                />
                <CartaoAcao
                    icone={<HandHeart size={30} />}
                    titulo='Pedir ajuda'
                    descricao='Precisa de algo? Conte o que é e quem pode ajudar vai te encontrar.'
                    pontos={['Sem comprovantes', 'Seu endereço fica protegido']}
                    acao='Cadastrar pedido de ajuda'
                    destino='/adicionar/pedido'
                />
            </div>

            {rascunho && (
                <FaixaRascunho titulo={rascunho.titulo} salvoEm={rascunho.atualizadaEm} destino={`/adicionar/item/${rascunho.id}`} />
            )}

            <InfoBanner tone='safe' title='Dicas de segurança' icon={<ShieldCheck size={18} className='text-sage' />}>
                Combine a entrega em locais públicos e nunca compartilhe seu endereço completo no chat.{' '}
                <Link to='/dicas-de-seguranca' className='underline underline-offset-4'>Ver todas as dicas</Link>
            </InfoBanner>
        </div>
    );
}

export default Adicionar;
