import { Link } from 'react-router';

import ItemCard from '@/components/ItemCard';
import { rotuloCondicao, type Doacao } from '@/types/doacao';
import { plural } from '@/utils/texto';

const SELO: Partial<Record<Doacao['situacao'], string>> = { RESERVADA: 'Reservada', ENTREGUE: 'Entregue' };

function AbaDoacoes({ doacoes, vazio }: { doacoes: Doacao[]; vazio: string }) {
    if (doacoes.length === 0) return <p className='py-8 text-body text-muted'>{vazio}</p>;

    return (
        <ul className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
            {doacoes.map((doacao) => {
                const interessados = doacao.situacao === 'DISPONIVEL' ? (doacao.totalPedidos ?? 0) : 0;
                return (
                <li key={doacao.id}>
                    <Link to={`/doacoes/${doacao.id}${interessados > 0 ? '#interessados' : ''}`} className='block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'>
                        <ItemCard
                            title={doacao.titulo ?? undefined}
                            description={doacao.descricao ?? undefined}
                            photoUrl={doacao.fotos[0]?.url}
                            status={SELO[doacao.situacao]}
                            chips={[doacao.categoria?.nome, rotuloCondicao(doacao.condicao)].filter(Boolean) as string[]}
                            location={doacao.localizacao?.bairro ?? undefined}
                            highlight={interessados > 0 ? plural(interessados, 'interessado', 'interessados') : undefined}
                        />
                    </Link>
                </li>
                );
            })}
        </ul>
    );
}

export default AbaDoacoes;
