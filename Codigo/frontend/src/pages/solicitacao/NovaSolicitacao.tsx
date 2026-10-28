import { useNavigate } from 'react-router';

import FormularioSolicitacao from '@/features/solicitacao/FormularioSolicitacao';
import { FORMULARIO_VAZIO } from '@/features/solicitacao/formulario';
import { cadastrarSolicitacao } from '@/services/solicitacoes';

/** Cadastro de pedido (`/adicionar/pedido`). */
function NovaSolicitacao() {
    const navigate = useNavigate();

    return (
        <FormularioSolicitacao
            modo='cadastro'
            inicial={FORMULARIO_VAZIO}
            saidaPara='/adicionar'
            aoEnviar={async (dados) => {
                const criada = await cadastrarSolicitacao(dados);
                navigate(`/adicionar/pedido/${criada.id}/publicado`);
            }}
        />
    );
}

export default NovaSolicitacao;
