import { Link } from 'react-router';

import ItemCard from '@/components/ItemCard';
import RotuloNumerado from '@/components/RotuloNumerado';
import { useDoacoes } from '@/hooks/useDoacoes';
import { rotuloCondicao } from '@/types/doacao';

function MaisPerto({ atualId }: { atualId: string }) {
    const { doacoes } = useDoacoes(9);
    const outras = doacoes.filter((doacao) => doacao.id !== atualId && !doacao.souDoador).slice(0, 4);
    if (outras.length === 0) return null;

    return (
        <section aria-labelledby='titulo-mais-perto' className='flex flex-col gap-6 pt-6'>
            <div className='flex flex-col gap-2'>
                <RotuloNumerado numero='03' traco>Também perto de você</RotuloNumerado>
                <h2 id='titulo-mais-perto' className='text-title-2 font-light'>Outras <strong className='font-extrabold'>doações</strong></h2>
            </div>
            <ul className='grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4'>
                {outras.map((doacao) => (
                    <li key={doacao.id}>
                        <Link to={`/doacoes/${doacao.id}`} className='block rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'>
                            <ItemCard
                                title={doacao.titulo ?? undefined}
                                description={doacao.descricao ?? undefined}
                                photoUrl={doacao.fotos[0]?.url}
                                status={doacao.situacao === 'RESERVADA' ? 'Reservada' : undefined}
                                verified={doacao.doadorVerificado}
                                chips={[doacao.categoria?.nome, rotuloCondicao(doacao.condicao)].filter(Boolean) as string[]}
                                location={[doacao.localizacao?.bairro, doacao.localizacao?.cidade].filter(Boolean).join(', ') || undefined}
                            />
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default MaisPerto;
