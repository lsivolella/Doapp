import { LoaderCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';

import { buttonClasses } from '@/components/Button/buttonStyles';
import AssistenteCadastro from '@/features/cadastro-doacao/AssistenteCadastro';
import CadastroDoacaoProvider from '@/features/cadastro-doacao/CadastroDoacaoProvider';
import { ApiError } from '@/services/api';
import { buscarDoacao } from '@/services/doacoes';
import type { Doacao } from '@/types/doacao';

type Carregamento =
    | { situacao: 'carregando' }
    | { situacao: 'pronto'; doacao: Doacao }
    | { situacao: 'erro'; mensagem: string };

function EditarDoacao() {
    const { id = '' } = useParams();
    const [carregamento, setCarregamento] = useState<Carregamento>({ situacao: 'carregando' });

    useEffect(() => {
        let ativo = true;
        buscarDoacao(id)
            .then((doacao) => ativo && setCarregamento({ situacao: 'pronto', doacao }))
            .catch((erro: unknown) => {
                const mensagem = erro instanceof ApiError ? erro.message : 'Não conseguimos abrir a doação.';
                if (ativo) setCarregamento({ situacao: 'erro', mensagem });
            });
        return () => {
            ativo = false;
        };
    }, [id]);

    if (carregamento.situacao === 'carregando') {
        return (
            <p role='status' className='flex items-center justify-center gap-2 py-16 text-body-l text-muted'>
                <LoaderCircle size={20} className='animate-spin' aria-hidden />
                Abrindo a doação…
            </p>
        );
    }

    if (carregamento.situacao === 'erro') {
        return (
            <section role='alert' className='mx-auto flex max-w-xl flex-col items-center gap-4 py-16 text-center'>
                <h1 className='text-title-3 leading-tight'>Algo deu errado</h1>
                <p className='text-body-l leading-snug text-muted'>{carregamento.mensagem}</p>
                <Link to='/minhas-doacoes' className={buttonClasses('primary')}>Ver minhas doações</Link>
            </section>
        );
    }

    const { doacao } = carregamento;
    if (doacao.situacao === 'RASCUNHO') return <Navigate to={`/adicionar/item/${doacao.id}`} replace />;
    if (!doacao.souDoador || doacao.situacao !== 'DISPONIVEL') {
        return (
            <section role='alert' className='mx-auto flex max-w-xl flex-col items-center gap-4 py-16 text-center'>
                <h1 className='text-title-3 leading-tight'>Esta doação não pode ser editada</h1>
                <p className='text-body-l leading-snug text-muted'>
                    {doacao.souDoador
                        ? 'Só dá para editar uma doação disponível, antes de ela ser reservada.'
                        : 'Só quem doou pode editar a doação.'}
                </p>
                <Link to={`/doacoes/${doacao.id}`} className={buttonClasses('primary')}>Ver a doação</Link>
            </section>
        );
    }

    return (
        <CadastroDoacaoProvider rascunho={doacao} edicao>
            <AssistenteCadastro />
        </CadastroDoacaoProvider>
    );
}

export default EditarDoacao;
