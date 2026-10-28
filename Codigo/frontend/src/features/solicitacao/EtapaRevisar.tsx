import AvisoPrivacidade from './AvisoPrivacidade';
import { textoLocalizacao } from './formatos';
import type { Formulario } from './formulario';
import SolicitacaoCard from './SolicitacaoCard';
import { textosDaUrgencia } from './urgencias';

interface EtapaRevisarProps {
    formulario: Formulario;
    nomeCategoria?: string;
    irPara: (etapa: number) => void;
}

function EtapaRevisar({ formulario, nomeCategoria, irPara }: EtapaRevisarProps) {
    const localizacao = { bairro: formulario.bairro, cidade: formulario.cidade };
    const urgencia = formulario.urgencia && textosDaUrgencia(formulario.urgencia);

    const linhas = [
        { rotulo: 'O que você precisa', valor: formulario.titulo.trim(), etapa: 0 },
        { rotulo: 'Categoria', valor: nomeCategoria ?? '', etapa: 1 },
        { rotulo: 'Para quando', valor: urgencia ? `${urgencia.rotulo} · ${urgencia.descricao}` : '', etapa: 1 },
        { rotulo: 'Onde', valor: textoLocalizacao(localizacao) || 'Não informado', etapa: 1 },
    ];

    return (
        <>
            <div className="flex justify-center rounded-2xl bg-background p-4 md:p-6">
                <div className="w-full max-w-md">
                    <SolicitacaoCard
                        titulo={formulario.titulo}
                        descricao={formulario.descricao}
                        nomeCategoria={nomeCategoria}
                        urgencia={formulario.urgencia}
                        localizacao={localizacao}
                    />
                </div>
            </div>

            <dl className="flex flex-col">
                {linhas.map(({ rotulo, valor, etapa }) => (
                    <div
                        key={rotulo}
                        className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-1 border-b border-border/10 py-3 sm:grid-cols-[11rem_minmax(0,1fr)_auto]"
                    >
                        <dt className="col-start-1 row-start-1 text-subtitle-s">{rotulo}</dt>
                        <dd className="col-start-1 row-start-2 text-body-l leading-normal break-words sm:col-start-2 sm:row-start-1">
                            {valor}
                        </dd>
                        <dd className="col-start-2 row-start-1 sm:col-start-3">
                            <button
                                type="button"
                                onClick={() => irPara(etapa)}
                                className="min-h-11 px-1 text-link underline underline-offset-4 hover:no-underline"
                            >
                                Alterar<span className="sr-only"> {rotulo.toLowerCase()}</span>
                            </button>
                        </dd>
                    </div>
                ))}
            </dl>

            <AvisoPrivacidade titulo="Seus contatos ficam guardados">
                Nome, telefone e e-mail não aparecem no pedido. Depois de publicar, você pode editar ou cancelar quando
                quiser.
            </AvisoPrivacidade>
        </>
    );
}

export default EtapaRevisar;
