import PageHeader from '@/components/PageHeader';
import { TOPICOS_SEGURANCA } from '@/features/bate-papo/dicas';

/** Dicas de segurança em tópicos (`/dicas-de-seguranca`, F32). Pública: dá para ler antes de criar a conta. */
function DicasSeguranca() {
    return (
        <div className='mx-auto flex max-w-3xl flex-col gap-8 pb-8'>
            <PageHeader
                title='Dicas de segurança'
                subtitle='Doar e receber no Doapp é simples. Estes cuidados deixam tudo mais tranquilo para os dois lados.'
            />
            <div className='grid gap-4 md:grid-cols-2'>
                {TOPICOS_SEGURANCA.map(({ titulo, icone: Icone, dicas }) => (
                    <section key={titulo} aria-labelledby={`dica-${titulo}`} className='flex flex-col gap-3 rounded-2xl border border-border/15 bg-surface p-5'>
                        <h2 id={`dica-${titulo}`} className='flex items-center gap-2.5 text-subtitle'>
                            <span className='grid size-9 shrink-0 place-items-center rounded-full bg-highlight/25' aria-hidden>
                                <Icone size={18} />
                            </span>
                            {titulo}
                        </h2>
                        <ul className='flex list-disc flex-col gap-2 pl-5 text-body-l leading-snug'>
                            {dicas.map((dica) => <li key={dica}>{dica}</li>)}
                        </ul>
                    </section>
                ))}
            </div>
        </div>
    );
}

export default DicasSeguranca;
