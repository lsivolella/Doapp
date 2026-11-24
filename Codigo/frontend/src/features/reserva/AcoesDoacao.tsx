import { Link } from 'react-router';

import { buttonClasses } from '@/components/Button/buttonStyles';
import IniciarConversa from '@/features/bate-papo/IniciarConversa';
import type { Doacao } from '@/types/doacao';
import { pedidoAtivo } from '@/types/reserva';

import PedirItem from './PedirItem';

interface AcoesDoacaoProps {
    doacao: Doacao;
    aoPedir: () => void;
}

function AcoesDoacao({ doacao, aoPedir }: AcoesDoacaoProps) {
    if (doacao.souDoador) {
        const pendentes = doacao.totalPedidos ?? 0;
        return (
            <>
                <h2 className='hidden text-subtitle lg:block'>Esta doação é sua</h2>
                <p className='text-body-l leading-snug'>{textoDoDoador(doacao.situacao, pendentes)}</p>
            </>
        );
    }

    const meuPedido = doacao.minhaReserva;
    if (meuPedido && pedidoAtivo(meuPedido.situacao)) {
        return (
            <>
                <h2 className='hidden text-subtitle lg:block'>Seu interesse</h2>
                <p className='text-body-l leading-snug'>
                    {meuPedido.situacao === 'CONFIRMADA'
                        ? 'O doador reservou este item para você.'
                        : 'Interesse registrado. Agora é só aguardar a resposta do doador.'}
                </p>
                <Link to={`/reservas/${meuPedido.id}`} className={buttonClasses('outline', 'w-full')}>Acompanhar</Link>
                <IniciarConversa inicio={{ reservaId: meuPedido.id }} rotulo='Conversar com o doador' />
            </>
        );
    }
    if (meuPedido?.situacao === 'ENTREGUE') {
        return <p className='text-body-l leading-snug'>Você recebeu este item. Obrigado por usar o Doapp!</p>;
    }

    if (doacao.situacao === 'DISPONIVEL') {
        return (
            <>
                <PedirItem doacaoId={doacao.id} aoPedir={aoPedir} />
                <IniciarConversa inicio={{ doacaoId: doacao.id }} rotulo='Tirar dúvidas com o doador' />
            </>
        );
    }

    return <p className='text-body-l leading-snug'>{textoIndisponivel(doacao.situacao)}</p>;
}

function textoDoDoador(situacao: Doacao['situacao'], pendentes: number) {
    if (situacao === 'RESERVADA') return 'Você reservou este item. Acompanhe na lista de interessados abaixo.';
    if (situacao === 'ENTREGUE') return 'Este item já foi entregue.';
    if (situacao === 'EXPIRADA') return 'Esta doação expirou e não está mais disponível.';
    if (pendentes === 0) return 'Ninguém demonstrou interesse ainda.';
    return pendentes === 1 ? '1 pessoa quer este item.' : `${pendentes} pessoas querem este item.`;
}

function textoIndisponivel(situacao: Doacao['situacao']) {
    if (situacao === 'RESERVADA') return 'Este item foi reservado para outra pessoa.';
    if (situacao === 'ENTREGUE') return 'Este item já foi entregue.';
    if (situacao === 'EXPIRADA') return 'Esta doação expirou e não está mais disponível.';
    return 'Esta doação não está mais disponível.';
}

export default AcoesDoacao;
