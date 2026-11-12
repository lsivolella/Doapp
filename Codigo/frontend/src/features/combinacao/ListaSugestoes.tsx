import { LoaderCircle } from 'lucide-react';

import SugestaoCard from './SugestaoCard';
import { useSugestoes } from './useSugestoes';

interface ListaSugestoesProps {
    solicitacaoId?: string;
    textoVazio: string;
}

function ListaSugestoes({ solicitacaoId, textoVazio }: ListaSugestoesProps) {
    const { sugestoes, carregando, erro, remover } = useSugestoes(solicitacaoId);

    if (carregando) {
        return (
            <p role='status' className='flex items-center gap-2 text-body text-muted'>
                <LoaderCircle size={18} className='animate-spin' aria-hidden />
                Carregando…
            </p>
        );
    }
    if (erro) return <p role='alert' className='text-body text-danger'>{erro}</p>;
    if (sugestoes.length === 0) return <p className='text-body leading-snug text-muted'>{textoVazio}</p>;

    return (
        <ul className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
            {sugestoes.map((sugestao) => (
                <li key={sugestao.id}>
                    <SugestaoCard sugestao={sugestao} aoRecusar={remover} />
                </li>
            ))}
        </ul>
    );
}

export default ListaSugestoes;
