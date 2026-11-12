import { Sparkles } from 'lucide-react';

import RotuloNumerado from '@/components/RotuloNumerado';
import ListaSugestoes from '@/features/combinacao/ListaSugestoes';

function Sugestoes() {
    return (
        <div className='mx-auto flex max-w-6xl flex-col gap-8 pt-4 pb-16 md:pt-8'>
            <header className='flex flex-col gap-3'>
                <RotuloNumerado>Combina com você</RotuloNumerado>
                <h1 className='flex items-center gap-3 text-title-1 font-semibold md:text-[2.75rem]'>
                    Sugestões para você
                    <Sparkles size={32} className='text-highlight' aria-hidden />
                </h1>
                <p className='max-w-2xl text-body-l text-muted'>
                    Doações na sua cidade que combinam com o que você pediu. Os pedidos urgentes aparecem primeiro.
                </p>
            </header>
            <ListaSugestoes textoVazio='Ainda não temos sugestões. Quando surgir uma doação compatível com um pedido seu, ela aparece aqui.' />
        </div>
    );
}

export default Sugestoes;
