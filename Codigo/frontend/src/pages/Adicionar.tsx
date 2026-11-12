import clsx from 'clsx';
import { ArrowRight, Check, HandHeart, PackageOpen, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { buttonClasses } from '@/components/Button/buttonStyles';
import InfoBanner from '@/components/InfoBanner';
import RotuloNumerado from '@/components/RotuloNumerado';

interface OpcaoProps {
    icone: ReactNode;
    titulo: string;
    descricao: string;
    pontos: string[];
    acao: string;
    destino: string;
    escura?: boolean;
}

function Opcao({ icone, titulo, descricao, pontos, acao, destino, escura = false }: OpcaoProps) {
    return (
        <article
            className={clsx(
                'flex flex-col gap-5 rounded-[2rem] p-7 md:p-10',
                escura ? 'bg-foreground text-background' : 'bg-surface shadow-card',
            )}
        >
            <span
                aria-hidden
                className={clsx(
                    'grid size-16 place-items-center rounded-2xl',
                    escura ? 'bg-accent text-accent-foreground' : 'bg-sage-soft text-sage',
                )}
            >
                {icone}
            </span>
            <div className='flex flex-1 flex-col gap-3'>
                <h2 className='font-display text-title-1 font-light md:text-[2.5rem]'>{titulo}</h2>
                <p className={clsx('text-body-l', escura ? 'text-faint' : 'text-muted')}>{descricao}</p>
                <ul className='mt-1 flex flex-col gap-2'>
                    {pontos.map((ponto) => (
                        <li key={ponto} className='flex items-center gap-2.5 text-body-l'>
                            <Check size={18} className={escura ? 'text-highlight' : 'text-sage'} aria-hidden />
                            {ponto}
                        </li>
                    ))}
                </ul>
            </div>
            <Link to={destino} className={buttonClasses(escura ? 'primary' : 'dark', 'w-full sm:w-auto sm:self-start')}>
                {acao}
                <ArrowRight size={18} aria-hidden />
            </Link>
        </article>
    );
}

function Adicionar() {
    return (
        <div className='mx-auto flex max-w-6xl flex-col gap-8 py-6 md:py-10'>
            <header className='flex flex-col gap-3'>
                <RotuloNumerado>Adicionar</RotuloNumerado>
                <h1 className='text-title-1 md:text-display'>O que você quer fazer?</h1>
                <p className='max-w-2xl text-body-l text-muted'>
                    Doe o que você não usa mais ou peça o que está precisando. Leva só alguns minutos.
                </p>
            </header>

            <div className='grid gap-5 md:grid-cols-2'>
                <Opcao
                    escura
                    icone={<PackageOpen size={30} />}
                    titulo='Doar um item'
                    descricao='Tem algo em bom estado parado em casa? Anuncie para alguém do seu bairro.'
                    pontos={['Leva uns 2 minutos', 'Você escolhe quem recebe']}
                    acao='Cadastrar item'
                    destino='/adicionar/item'
                />
                <Opcao
                    icone={<HandHeart size={30} />}
                    titulo='Pedir ajuda'
                    descricao='Precisa de algo? Conte o que é e quem pode ajudar vai te encontrar.'
                    pontos={['Sem comprovantes', 'Seu endereço fica protegido']}
                    acao='Cadastrar pedido'
                    destino='/adicionar/pedido'
                />
            </div>

            <InfoBanner tone='safe' title='Dicas de segurança' icon={<ShieldCheck size={18} className='text-sage' />}>
                Combine a entrega em locais públicos e nunca compartilhe seu endereço completo no chat.{' '}
                <Link to='/dicas-de-seguranca' className='underline underline-offset-4'>Ver todas as dicas</Link>
            </InfoBanner>
        </div>
    );
}

export default Adicionar;
