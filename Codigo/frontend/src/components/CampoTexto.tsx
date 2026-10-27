import clsx from 'clsx';
import { useId } from 'react';

import MensagemErro from './MensagemErro';

interface CampoTextoProps {
    rotulo: string;
    valor: string;
    aoMudar: (valor: string) => void;
    obrigatorio?: boolean;
    /** Esconde o "(obrigatório)" / "(opcional)" quando o grupo do campo já diz isso. */
    semMarcador?: boolean;
    dica?: string;
    erro?: string;
    maximo?: number;
    multilinha?: boolean;
    autoComplete?: string;
}

/** Campo com rótulo sempre visível, contador de caracteres, dica e erro ligados ao input para leitores de tela. */
function CampoTexto({
    rotulo,
    valor,
    aoMudar,
    obrigatorio = false,
    semMarcador = false,
    dica,
    erro,
    maximo,
    multilinha = false,
    autoComplete,
}: CampoTextoProps) {
    const id = useId();
    const idDica = `${id}-dica`;
    const idErro = `${id}-erro`;
    const descritoPor = [erro && idErro, dica && idDica].filter(Boolean).join(' ') || undefined;

    const atributos = {
        id,
        value: valor,
        maxLength: maximo,
        required: obrigatorio,
        autoComplete,
        'aria-invalid': !!erro,
        'aria-describedby': descritoPor,
        className: clsx(
            'w-full rounded-xl bg-surface px-4 text-body-l leading-normal text-foreground',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground',
            erro ? 'border-2 border-border' : 'border-[1.5px] border-border/35',
            multilinha ? 'min-h-36 resize-y py-3.5' : 'h-13',
        ),
    };

    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-3">
                <label htmlFor={id} className="text-subtitle">
                    {rotulo}
                    {!semMarcador && (
                        <span className="ml-1 text-body text-muted">{obrigatorio ? '(obrigatório)' : '(opcional)'}</span>
                    )}
                </label>
                {maximo && (
                    <span className="text-caption text-muted">
                        {valor.length}/{maximo}
                    </span>
                )}
            </div>
            {multilinha ? (
                <textarea rows={5} onChange={(e) => aoMudar(e.target.value)} {...atributos} />
            ) : (
                <input type="text" onChange={(e) => aoMudar(e.target.value)} {...atributos} />
            )}
            {erro && <MensagemErro id={idErro}>{erro}</MensagemErro>}
            {dica && (
                <p id={idDica} className="text-body leading-normal text-muted">
                    {dica}
                </p>
            )}
        </div>
    );
}

export default CampoTexto;
