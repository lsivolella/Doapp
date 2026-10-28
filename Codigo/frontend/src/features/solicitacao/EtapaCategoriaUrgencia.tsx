import clsx from 'clsx';
import { Check } from 'lucide-react';

import CampoTexto from '@/components/CampoTexto';
import MensagemErro from '@/components/MensagemErro';
import type { Categoria } from '@/services/categorias';
import { SOLICITACAO } from '@/config/solicitacao';
import { type AlterarCampo, type Erros, type Formulario } from './formulario';
import { URGENCIAS } from './urgencias';

interface EtapaCategoriaUrgenciaProps {
    formulario: Formulario;
    erros: Erros;
    alterar: AlterarCampo;
    categorias: Categoria[];
    carregandoCategorias: boolean;
    erroCategorias: string | null;
}

const foco = 'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground';

function EtapaCategoriaUrgencia({
    formulario,
    erros,
    alterar,
    categorias,
    carregandoCategorias,
    erroCategorias,
}: EtapaCategoriaUrgenciaProps) {
    return (
        <>
            <fieldset className="flex flex-col gap-3" aria-describedby={erros.categoriaId ? 'erro-categoria' : undefined}>
                <legend className="mb-3 text-subtitle">
                    Categoria <span className="text-body text-muted">(obrigatório)</span>
                </legend>
                {erros.categoriaId && <MensagemErro id="erro-categoria">{erros.categoriaId}</MensagemErro>}
                {carregandoCategorias && (
                    <p role="status" className="text-body text-muted">
                        Carregando categorias…
                    </p>
                )}
                {erroCategorias && <MensagemErro>{erroCategorias}</MensagemErro>}
                <div className="flex flex-wrap gap-2">
                    {categorias.map((categoria) => {
                        const marcada = categoria.id === formulario.categoriaId;
                        return (
                            <label
                                key={categoria.id}
                                className={clsx(
                                    'inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] px-4 text-label',
                                    foco,
                                    marcada
                                        ? 'border-border bg-foreground text-surface'
                                        : 'border-border/30 bg-surface text-foreground hover:border-border',
                                )}
                            >
                                <input
                                    type="radio"
                                    name="categoria"
                                    value={categoria.id}
                                    checked={marcada}
                                    onChange={() => alterar('categoriaId', categoria.id)}
                                    className="sr-only"
                                />
                                {marcada && <Check className="size-4" strokeWidth={3} aria-hidden />}
                                {categoria.nome}
                            </label>
                        );
                    })}
                </div>
            </fieldset>

            <fieldset
                className="flex flex-col gap-3"
                aria-describedby={clsx('dica-urgencia', erros.urgencia && 'erro-urgencia')}
            >
                <legend className="mb-1 text-subtitle">
                    Para quando você precisa? <span className="text-body text-muted">(obrigatório)</span>
                </legend>
                <p id="dica-urgencia" className="text-body leading-normal text-muted">
                    Pedidos urgentes aparecem em destaque. Escolha o que for mais verdadeiro para você.
                </p>
                {erros.urgencia && <MensagemErro id="erro-urgencia">{erros.urgencia}</MensagemErro>}
                <div className="grid gap-3 sm:grid-cols-3">
                    {URGENCIAS.map(({ valor, rotulo, descricao, icone: Icone }) => {
                        const marcada = valor === formulario.urgencia;
                        return (
                            <label
                                key={valor}
                                className={clsx(
                                    'relative flex cursor-pointer items-center gap-3.5 rounded-2xl bg-surface p-4 pr-11 sm:flex-col sm:items-start',
                                    foco,
                                    marcada ? 'border-[2.5px] border-border' : 'border-[1.5px] border-border/25 hover:border-border/60',
                                )}
                            >
                                <input
                                    type="radio"
                                    name="urgencia"
                                    value={valor}
                                    checked={marcada}
                                    onChange={() => alterar('urgencia', valor)}
                                    className="sr-only"
                                />
                                <span
                                    className={clsx(
                                        'flex size-10 shrink-0 items-center justify-center rounded-xl',
                                        valor === 'ALTA' ? 'bg-highlight' : 'bg-background',
                                    )}
                                >
                                    <Icone className="size-5" aria-hidden />
                                </span>
                                <span className="flex flex-col gap-1">
                                    <span className="text-subtitle font-bold">{rotulo}</span>
                                    <span className="text-body leading-snug text-muted">{descricao}</span>
                                </span>
                                {marcada && (
                                    <span className="absolute top-3 right-3 flex size-6 items-center justify-center rounded-full bg-foreground text-surface">
                                        <Check className="size-3.5" strokeWidth={3.5} aria-hidden />
                                    </span>
                                )}
                            </label>
                        );
                    })}
                </div>
            </fieldset>

            <fieldset className="flex flex-col gap-3" aria-describedby="dica-local">
                <legend className="mb-1 text-subtitle">
                    Onde você está <span className="text-body text-muted">(opcional)</span>
                </legend>
                <p id="dica-local" className="text-body leading-normal text-muted">
                    Ajuda a encontrar doadores perto de você. Só o bairro e a cidade aparecem, nunca o seu endereço.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                    <CampoTexto
                        rotulo="Bairro"
                        semMarcador
                        valor={formulario.bairro}
                        aoMudar={(valor) => alterar('bairro', valor)}
                        maximo={SOLICITACAO.localMaximo}
                        erro={erros.bairro}
                        autoComplete="address-level3"
                    />
                    <CampoTexto
                        rotulo="Cidade"
                        semMarcador
                        valor={formulario.cidade}
                        aoMudar={(valor) => alterar('cidade', valor)}
                        maximo={SOLICITACAO.localMaximo}
                        erro={erros.cidade}
                        autoComplete="address-level2"
                    />
                </div>
            </fieldset>
        </>
    );
}

export default EtapaCategoriaUrgencia;
