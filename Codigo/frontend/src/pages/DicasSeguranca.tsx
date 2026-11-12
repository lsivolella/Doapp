import clsx from 'clsx';
import { Phone } from 'lucide-react';

import RotuloNumerado from '@/components/RotuloNumerado';
import LayoutConta from '@/features/conta/LayoutConta';
import { TOPICOS_SEGURANCA } from '@/features/bate-papo/dicas';

const TONS = [
    'bg-navy-soft text-navy',
    'bg-sage-soft text-sage',
    'bg-highlight-soft text-foreground',
    'bg-accent-soft text-accent',
    'bg-danger-soft text-danger',
];

function DicasSeguranca() {
    return (
        <LayoutConta>
            <div className='mx-auto flex max-w-6xl flex-col gap-10 pb-10'>
                <header className='flex max-w-3xl flex-col gap-4'>
                    <RotuloNumerado numero='Ajuda' traco>Dicas de segurança</RotuloNumerado>
                    <h1 className='text-title-1 md:text-display'>
                        Doar e receber com <strong>tranquilidade</strong>
                    </h1>
                    <p className='text-body-l text-muted md:text-subtitle-l md:font-normal'>
                        Doar e receber no Doapp é simples. Estes cuidados deixam tudo mais tranquilo para os dois lados.
                    </p>
                </header>
                <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
                    {TOPICOS_SEGURANCA.map(({ titulo, icone: Icone, dicas }, indice) => (
                        <section
                            key={titulo}
                            aria-labelledby={`dica-${indice}`}
                            className='flex flex-col gap-4 rounded-painel bg-surface p-6 shadow-card'
                        >
                            <div className='flex items-center justify-between'>
                                <span className={clsx('grid size-12 place-items-center rounded-2xl', TONS[indice % TONS.length])} aria-hidden>
                                    <Icone size={22} />
                                </span>
                                <span aria-hidden className='font-display text-title-1 text-faint'>
                                    {String(indice + 1).padStart(2, '0')}
                                </span>
                            </div>
                            <h2 id={`dica-${indice}`} className='text-title-3'>{titulo}</h2>
                            <ul className='flex list-disc flex-col gap-2 pl-5 text-body-l text-muted'>
                                {dicas.map((dica) => <li key={dica}>{dica}</li>)}
                            </ul>
                        </section>
                    ))}
                    <section aria-labelledby='dica-emergencia' className='flex flex-col gap-4 rounded-painel bg-foreground p-6 text-background'>
                        <span className='grid size-12 place-items-center rounded-2xl bg-highlight text-foreground' aria-hidden>
                            <Phone size={22} />
                        </span>
                        <h2 id='dica-emergencia' className='text-title-3'>Em perigo? Ligue 190</h2>
                        <p className='text-body-l text-faint'>
                            Polícia Militar, 24 horas por dia. Se algo der errado numa entrega, não insista: saia do local e peça ajuda.
                        </p>
                    </section>
                </div>
            </div>
        </LayoutConta>
    );
}

export default DicasSeguranca;
