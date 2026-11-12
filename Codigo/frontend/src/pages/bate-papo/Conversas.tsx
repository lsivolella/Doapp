import RotuloNumerado from '@/components/RotuloNumerado';
import ListaConversas from '@/features/bate-papo/ListaConversas';

function Conversas() {
    return (
        <div className='mx-auto flex max-w-3xl flex-col gap-6 pb-8'>
            <header className='flex flex-col gap-2'>
                <RotuloNumerado>Mensagens</RotuloNumerado>
                <h1 className='text-title-1'>Bate-<strong>papo</strong></h1>
                <p className='text-body-l text-muted'>Suas conversas sobre doações e pedidos. Seus contatos não aparecem para ninguém.</p>
            </header>
            <ListaConversas />
        </div>
    );
}

export default Conversas;
