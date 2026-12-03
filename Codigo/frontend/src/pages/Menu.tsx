import { ArchiveRestore, ChevronRight, LogOut, Settings, ShieldCheck, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import PageHeader from '@/components/PageHeader';
import { useAutenticacao } from '@/features/autenticacao/useAutenticacao';

const LINHA = 'flex items-center gap-4 rounded-card bg-surface px-4 py-3.5 text-left text-card-title shadow-card transition-colors hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

function Menu() {
    const { sair } = useAutenticacao();
    const navigate = useNavigate();
    const [saindo, setSaindo] = useState(false);

    async function encerrarSessao() {
        setSaindo(true);
        await sair();
        navigate('/', { replace: true });
    }

    return (
        <div className='mx-auto flex w-full max-w-3xl flex-col gap-8 pb-8'>
            <PageHeader title='Menu' subtitle='Gerencie sua conta, suas preferências e encontre ajuda.' />
            <section aria-labelledby='titulo-doacoes' className='flex flex-col gap-3'>
                <h2 id='titulo-doacoes' className='text-eyebrow text-muted'>Doações</h2>
                <Link to='/sugestoes' className={LINHA}>
                    <span aria-hidden className='grid size-10 place-items-center rounded-xl bg-highlight-soft text-foreground'><Sparkles size={20} /></span>
                    <span className='flex-1'>Sugestões para você</span>
                    <ChevronRight size={20} className='text-faint' aria-hidden />
                </Link>
                <Link to='/itens-excluidos' className={LINHA}>
                    <span aria-hidden className='grid size-10 place-items-center rounded-xl bg-surface-soft text-muted'><ArchiveRestore size={20} /></span>
                    <span className='flex-1'>Itens excluídos</span>
                    <ChevronRight size={20} className='text-faint' aria-hidden />
                </Link>
            </section>
            <section aria-labelledby='titulo-conta' className='flex flex-col gap-3'>
                <h2 id='titulo-conta' className='text-eyebrow text-muted'>Sua conta</h2>
                <Link to='/conta' className={LINHA}>
                    <span aria-hidden className='grid size-10 place-items-center rounded-xl bg-navy-soft text-navy'><Settings size={20} /></span>
                    <span className='flex-1'>Dados da conta</span>
                    <ChevronRight size={20} className='text-faint' aria-hidden />
                </Link>
                <button
                    type='button'
                    onClick={encerrarSessao}
                    disabled={saindo}
                    className={`${LINHA} text-danger disabled:opacity-60`}
                >
                    <span aria-hidden className='grid size-10 place-items-center rounded-xl bg-danger-soft'><LogOut size={20} /></span>
                    <span className='flex-1'>{saindo ? 'Saindo…' : 'Sair'}</span>
                    <ChevronRight size={20} className='text-faint' aria-hidden />
                </button>
            </section>
            <section aria-labelledby='titulo-ajuda' className='flex flex-col gap-3'>
                <h2 id='titulo-ajuda' className='text-eyebrow text-muted'>Ajuda</h2>
                <Link to='/dicas-de-seguranca' className={LINHA}>
                    <span aria-hidden className='grid size-10 place-items-center rounded-xl bg-sage-soft text-sage'><ShieldCheck size={20} /></span>
                    <span className='flex-1'>Dicas de segurança</span>
                    <ChevronRight size={20} className='text-faint' aria-hidden />
                </Link>
            </section>
        </div>
    );
}

export default Menu;
