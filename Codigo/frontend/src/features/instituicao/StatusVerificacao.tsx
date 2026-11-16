import { BadgeCheck, Clock3, Info } from 'lucide-react';

import { EXPLICACAO_SELO } from '@/components/SeloVerificado';
import type { Usuario } from '@/types/autenticacao';

function StatusVerificacao({ instituicao }: { instituicao: NonNullable<Usuario['instituicao']> }) {
    if (!instituicao.cnpj) {
        return (
            <p className='flex items-start gap-3 rounded-card bg-surface-soft p-4 text-body text-muted'>
                <Info size={18} className='mt-0.5 shrink-0' aria-hidden />
                Informe o CNPJ para ganhar o selo de instituição verificada. É opcional.
            </p>
        );
    }
    if (instituicao.verificacao === 'VERIFICADO') {
        return (
            <p className='flex items-start gap-3 rounded-card bg-navy-soft p-4 text-body text-foreground'>
                <BadgeCheck size={18} className='mt-0.5 shrink-0 text-navy' aria-hidden />
                <span>
                    <strong className='font-semibold'>Instituição verificada.</strong> {EXPLICACAO_SELO}
                    {instituicao.razaoSocial && <> Razão social: {instituicao.razaoSocial}.</>}
                </span>
            </p>
        );
    }
    if (instituicao.verificacao === 'PENDENTE') {
        return (
            <p className='flex items-start gap-3 rounded-card bg-highlight-soft p-4 text-body text-foreground'>
                <Clock3 size={18} className='mt-0.5 shrink-0' aria-hidden />
                Ainda estamos conferindo o CNPJ na Receita Federal. Assim que der certo, o selo aparece sozinho.
            </p>
        );
    }
    return (
        <p className='flex items-start gap-3 rounded-card bg-surface-soft p-4 text-body text-muted'>
            <Info size={18} className='mt-0.5 shrink-0' aria-hidden />
            O CNPJ informado não está ativo na Receita Federal, então a conta fica sem o selo. Se ele mudou, é só atualizar aqui.
        </p>
    );
}

export default StatusVerificacao;
