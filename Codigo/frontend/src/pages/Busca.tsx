import { Search, Sparkles } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';

import { buttonClasses } from '@/components/Button/buttonStyles';
import RotuloNumerado from '@/components/RotuloNumerado';

function Busca() {
    const [parametros] = useSearchParams();
    const termo = parametros.get('q')?.trim() ?? '';

    return (
        <section aria-labelledby='titulo-busca' className='mx-auto flex max-w-2xl flex-col items-center gap-5 py-14 text-center md:py-20'>
            <span aria-hidden className='relative mb-2 block h-32 w-40'>
                <span className='absolute top-0 left-0 grid size-28 place-items-center rounded-[2rem] bg-highlight-soft text-highlight'>
                    <Search size={44} />
                </span>
                <span className='absolute right-0 bottom-0 grid size-18 place-items-center rounded-3xl bg-sage-soft text-sage'>
                    <Sparkles size={28} />
                </span>
            </span>
            <RotuloNumerado>Explorar</RotuloNumerado>
            <h1 id='titulo-busca' className='text-title-1 font-semibold break-words md:text-[2.75rem]'>
                {termo ? <>Resultados para “{termo}”</> : 'Pesquisar'}
            </h1>
            <p className='max-w-lg text-body-l text-muted'>
                A busca de doações e pedidos ainda está em construção. Em breve os resultados aparecem aqui.
            </p>
            <Link to='/' className={buttonClasses('dark', 'mt-2')}>Ver doações e pedidos recentes</Link>
        </section>
    );
}

export default Busca;
