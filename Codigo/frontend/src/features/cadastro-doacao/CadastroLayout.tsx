import { useEffect, useRef, type ReactNode } from 'react';

import PageHeader from '@/components/PageHeader';
import ProgressStepper from '@/components/ProgressStepper/ProgressStepper';
import { useAgora } from '@/hooks/useAgora';
import { tempoDesde } from '@/utils/datas';

import { useCadastroDoacao } from './useCadastroDoacao';
import { ETAPAS } from './validacao';

interface CadastroLayoutProps {
    titulo: string;
    destaque: string;
    children: ReactNode;
    lateral?: ReactNode;
}

function CadastroLayout({ titulo, destaque, children, lateral }: CadastroLayoutProps) {
    const { estado, irParaEtapa } = useCadastroDoacao();
    const agora = useAgora();
    const tituloRef = useRef<HTMLHeadingElement>(null);
    const primeiraEtapaExibida = useRef(estado.etapa);

    useEffect(() => {
        if (estado.etapa !== primeiraEtapaExibida.current) {
            tituloRef.current?.focus();
            primeiraEtapaExibida.current = -1;
        }
    }, [estado.etapa]);

    return (
        <div className='mx-auto flex max-w-6xl flex-col gap-8 py-8'>
            <PageHeader
                eyebrow='Doar um item'
                title={<>{titulo} <strong>{destaque}</strong></>}
                titleRef={tituloRef}
                backTo='/adicionar'
                actions={
                    <p className='text-caption text-muted'>
                        {estado.salvoEm ? `Rascunho salvo ${tempoDesde(estado.salvoEm, agora)}` : 'Rascunho ainda não salvo'}
                    </p>
                }
            />
            <ProgressStepper
                steps={[...ETAPAS]}
                currentStep={estado.etapa}
                maxStep={estado.etapaMaxima}
                onStepClick={irParaEtapa}
            />
            {lateral ? (
                <div className='grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]'>
                    <div className='min-w-0'>{children}</div>
                    <div className='flex flex-col gap-6 lg:sticky lg:top-6'>{lateral}</div>
                </div>
            ) : (
                <div className='mx-auto w-full max-w-3xl'>{children}</div>
            )}
        </div>
    );
}

export default CadastroLayout;
