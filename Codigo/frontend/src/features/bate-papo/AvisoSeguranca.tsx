import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router';

import { AVISO_PRIMEIRA_MENSAGEM } from './dicas';

/** Aviso que abre toda conversa, antes da primeira mensagem (F32, heurística #2). */
function AvisoSeguranca() {
    return (
        <aside
            aria-label='Dicas de segurança'
            className='mx-auto flex w-full max-w-md flex-col gap-2 rounded-2xl bg-highlight/20 p-4 text-body leading-snug'
        >
            <p className='flex items-center gap-2 text-subtitle-s'>
                <ShieldCheck size={18} aria-hidden />
                Antes de combinar
            </p>
            <ul className='flex list-disc flex-col gap-1 pl-5'>
                {AVISO_PRIMEIRA_MENSAGEM.map((dica) => <li key={dica}>{dica}</li>)}
            </ul>
            <Link to='/dicas-de-seguranca' className='self-start text-link underline underline-offset-4 hover:text-accent'>
                Ver todas as dicas
            </Link>
        </aside>
    );
}

export default AvisoSeguranca;
