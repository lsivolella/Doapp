import PageHeader from '@/components/PageHeader';
import ListaSugestoes from '@/features/combinacao/ListaSugestoes';

/** Doações compatíveis com os pedidos abertos do usuário (`/sugestoes`). */
function Sugestoes() {
    return (
        <div className='flex flex-col gap-8 pb-16'>
            <PageHeader title='Sugestões para você' subtitle='Doações na sua cidade que combinam com o que você pediu. Os pedidos urgentes aparecem primeiro.' />
            <ListaSugestoes textoVazio='Ainda não temos sugestões. Quando surgir uma doação compatível com um pedido seu, ela aparece aqui.' />
        </div>
    );
}

export default Sugestoes;
