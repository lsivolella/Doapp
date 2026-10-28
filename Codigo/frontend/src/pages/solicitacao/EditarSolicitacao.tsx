import { LoaderCircle } from 'lucide-react';
import { useNavigate, useParams } from 'react-router';

import AvisoPagina from '@/features/solicitacao/AvisoPagina';
import FormularioSolicitacao from '@/features/solicitacao/FormularioSolicitacao';
import { formularioDe } from '@/features/solicitacao/formulario';
import { useSolicitacao } from '@/hooks/useSolicitacao';
import { editarSolicitacao } from '@/services/solicitacoes';

/** Edição de um pedido aberto (`/pedidos/:id/editar`). */
function EditarSolicitacao() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { solicitacao, carregando, erro } = useSolicitacao(id);

    if (carregando) {
        return (
            <p role='status' className='flex items-center justify-center gap-2 py-16 text-body-l text-muted'>
                <LoaderCircle size={20} className='animate-spin' aria-hidden />
                Carregando…
            </p>
        );
    }
    if (erro || !solicitacao) return <AvisoPagina titulo='Algo deu errado' mensagem={erro ?? undefined} />;

    // A API também confere (403/409); aqui é só para não mostrar um formulário que não vai funcionar.
    if (!solicitacao.souDono || solicitacao.situacao !== 'ABERTA') {
        return (
            <AvisoPagina
                titulo='Este pedido não pode ser editado'
                mensagem='Só quem fez o pedido pode editá-lo, e só enquanto ele estiver aberto.'
                voltarPara={`/pedidos/${solicitacao.id}`}
                textoVoltar='Ver o pedido'
            />
        );
    }

    return (
        <FormularioSolicitacao
            key={solicitacao.id}
            modo='edicao'
            inicial={formularioDe(solicitacao)}
            saidaPara={`/pedidos/${solicitacao.id}`}
            aoEnviar={async (dados) => {
                await editarSolicitacao(solicitacao.id, dados);
                navigate(`/pedidos/${solicitacao.id}`, { state: { aviso: 'Pronto! Seu pedido foi atualizado.' } });
            }}
        />
    );
}

export default EditarSolicitacao;
