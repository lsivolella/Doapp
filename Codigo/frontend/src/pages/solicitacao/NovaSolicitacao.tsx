import { useNavigate } from 'react-router';

import FormularioSolicitacao from '@/components/solicitacao/FormularioSolicitacao';
import { FORMULARIO_VAZIO } from '@/components/solicitacao/formulario';
import { cadastrarSolicitacao } from '@/services/solicitacoes';

function NovaSolicitacao() {
    const navigate = useNavigate();

    return (
        <FormularioSolicitacao
            modo="cadastro"
            inicial={FORMULARIO_VAZIO}
            saidaPara="/"
            aoEnviar={async (dados) => {
                const criada = await cadastrarSolicitacao(dados);
                navigate(`/pedidos/${criada.id}/publicado`);
            }}
        />
    );
}

export default NovaSolicitacao;
