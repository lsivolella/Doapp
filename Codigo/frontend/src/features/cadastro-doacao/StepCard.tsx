import { CircleAlert } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';

import Button from '@/components/Button/Button';
import CamposPendentes from '@/components/CamposPendentes';

interface StepCardProps {
    descricao: string;
    children?: ReactNode;
    rotuloAvancar: string;
    onAvancar: () => void;
    onVoltar?: () => void;
    onSalvarRascunho?: () => void;
    ocupado: boolean;
    status?: string | null;
    erroGeral?: string | null;
    pendentes?: string[];
}

function StepCard({
    descricao, children, rotuloAvancar, onAvancar, onVoltar, onSalvarRascunho, ocupado, status, erroGeral, pendentes = [],
}: StepCardProps) {
    function aoEnviar(evento: FormEvent) {
        evento.preventDefault();
        onAvancar();
    }

    return (
        <form noValidate onSubmit={aoEnviar} className='flex flex-col gap-8 rounded-painel bg-surface p-5 shadow-card md:p-8'>
            <p className='text-body-l text-muted'>{descricao}</p>

            {children}

            {erroGeral && (
                <p role='alert' className='flex items-start gap-2 rounded-card bg-danger-soft p-3 text-body text-danger'>
                    <CircleAlert size={18} className='mt-0.5 shrink-0' aria-hidden />
                    {erroGeral}
                </p>
            )}

            <CamposPendentes campos={pendentes} />

            <footer className='flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between'>
                <div className='flex items-center gap-3'>
                    {onSalvarRascunho && <Button variant='secondary' onClick={onSalvarRascunho} disabled={ocupado}>Salvar rascunho</Button>}
                    <span role='status' className='text-caption text-muted'>{status}</span>
                </div>
                <div className='flex flex-col-reverse gap-3 sm:flex-row'>
                    {onVoltar && <Button variant='outline' onClick={onVoltar} disabled={ocupado}>Voltar</Button>}
                    <Button type='submit' loading={ocupado}>{rotuloAvancar}</Button>
                </div>
            </footer>
        </form>
    );
}

export default StepCard;
