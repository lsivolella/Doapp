import { Check } from 'lucide-react';
import { Link, useParams } from 'react-router';

import { botaoPrimario, botaoSecundario, linkTexto } from '@/components/solicitacao/estilos';
import SolicitacaoCard from '@/components/solicitacao/SolicitacaoCard';
import { useSolicitacao } from '@/hooks/useSolicitacao';

function PedidoPublicado() {
    const { id } = useParams();
    const { solicitacao } = useSolicitacao(id);

    return (
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 py-10 md:px-6 md:py-16 lg:flex-row lg:items-start lg:gap-12">
            <section className="flex flex-1 flex-col items-start gap-6">
                <span className="flex size-20 items-center justify-center rounded-full bg-highlight">
                    <Check className="size-10" strokeWidth={2.5} aria-hidden />
                </span>
                <div className="flex flex-col gap-3">
                    <h1 className="text-title-2 leading-tight md:text-display">Seu pedido está no ar!</h1>
                    <p className="text-body-l leading-relaxed text-muted md:text-subtitle-l md:font-normal">
                        Pessoas perto de você já podem ver do que você precisa. Quando alguém oferecer ajuda, vocês
                        conversam pelo Doapp, sem expor seus contatos.
                    </p>
                </div>
                <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                    <Link to={`/pedidos/${id}`} className={botaoPrimario}>
                        Ver meu pedido
                    </Link>
                    <Link to="/pedidos/novo" className={botaoSecundario}>
                        Fazer outro pedido
                    </Link>
                </div>
                <Link to="/" className={linkTexto}>
                    Voltar para o início
                </Link>
            </section>

            {solicitacao && (
                <aside className="flex flex-col gap-3 lg:w-96">
                    <h2 className="text-subtitle">Assim seu pedido aparece</h2>
                    <SolicitacaoCard
                        titulo={solicitacao.titulo}
                        descricao={solicitacao.descricao}
                        nomeCategoria={solicitacao.categoria?.nome}
                        urgencia={solicitacao.urgencia}
                        localizacao={solicitacao.localizacao}
                    />
                </aside>
            )}
        </div>
    );
}

export default PedidoPublicado;
