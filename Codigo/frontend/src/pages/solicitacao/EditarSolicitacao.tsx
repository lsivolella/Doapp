import { useNavigate, useParams } from 'react-router';

import AvisoPagina from '@/components/solicitacao/AvisoPagina';
import FormularioSolicitacao from '@/components/solicitacao/FormularioSolicitacao';
import { formularioDe } from '@/components/solicitacao/formulario';
import { useSolicitacao } from '@/hooks/useSolicitacao';
import { editarSolicitacao } from '@/services/solicitacoes';

function EditarSolicitacao() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { solicitacao, carregando, erro } = useSolicitacao(id);

    if (carregando) {
        return (
            <p role="status" className="px-4 py-16 text-center text-body-l text-muted">
                Carregando pedido…
            </p>
        );
    }
    if (erro || !solicitacao) return <AvisoPagina titulo={erro ?? 'Não encontramos este pedido.'} />;

    // A API também confere (403/409); aqui é só para não mostrar um formulário que não vai funcionar.
    if (!solicitacao.souDono || solicitacao.situacao !== 'ABERTA') {
        return (
            <AvisoPagina
                titulo="Este pedido não pode ser editado."
                voltarPara={`/pedidos/${solicitacao.id}`}
                textoVoltar="Ver o pedido"
            />
        );
    }

    return (
        <FormularioSolicitacao
            key={solicitacao.id}
            modo="edicao"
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
